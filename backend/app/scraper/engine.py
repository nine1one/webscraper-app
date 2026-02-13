from bs4 import BeautifulSoup
from typing import Dict, Any, List, Optional
import cloudscraper
import re
import logging

logger = logging.getLogger(__name__)


class ScraperEngine:
    def __init__(self, method: str = "cloudscraper"):
        """
        Initialize scraper with specified method.
        
        Args:
            method: Scraping method - 'cloudscraper', 'playwright', or 'requests'
        """
        self.method = method
        self._playwright_browser = None
        
        if method == "cloudscraper":
            self.scraper = cloudscraper.create_scraper(
                browser={
                    'browser': 'chrome', 
                    'platform': 'windows', 
                    'desktop': True,
                    'mobile': False
                }
            )
    
    def fetch(self, url: str) -> str:
        """Fetch HTML from URL using the configured method."""
        if self.method == "playwright":
            return self._fetch_playwright(url)
        elif self.method == "requests":
            return self._fetch_requests(url)
        else:
            return self._fetch_cloudscraper(url)
    
    def _fetch_cloudscraper(self, url: str) -> str:
        """Fetch using cloudscraper (handles Cloudflare)."""
        try:
            response = self.scraper.get(url, timeout=30)
            response.raise_for_status()
            return response.text
        except Exception as e:
            logger.error(f"Cloudscraper error fetching {url}: {str(e)}")
            raise
    
    def _fetch_requests(self, url: str) -> str:
        """Fetch using plain requests."""
        import requests
        resp = requests.get(
            url, 
            headers={
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            }, 
            timeout=30
        )
        resp.raise_for_status()
        return resp.text
    
    def _fetch_playwright(self, url: str) -> str:
        """Fetch using Playwright (handles JavaScript rendering)."""
        from playwright.sync_api import sync_playwright
        
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(headless=True)
                page = browser.new_page()
                page.goto(url, wait_until="networkidle", timeout=30000)
                html = page.content()
                browser.close()
                return html
        except Exception as e:
            logger.error(f"Playwright error fetching {url}: {str(e)}")
            raise
    
    def extract(self, html: str, selectors: Dict[str, str]) -> List[Dict[str, Any]]:
        """Extract data from HTML using CSS selectors."""
        soup = BeautifulSoup(html, 'html.parser')
        results = []
        
        container_selector = selectors.get('_container', 'body')
        
        try:
            elements = soup.select(container_selector)
        except Exception as e:
            logger.error(f"Error selecting container '{container_selector}': {str(e)}")
            elements = [soup]
        
        if not elements:
            elements = [soup]
        
        item_selectors = {k: v for k, v in selectors.items() if not k.startswith('_')}
        
        if not item_selectors:
            item_selectors = {"content": "body"}
        
        for el in elements:
            record = {}
            for field_name, selector in item_selectors.items():
                try:
                    if selector.startswith('regex:'):
                        pattern = selector[6:]
                        match = re.search(pattern, str(el))
                        record[field_name] = match.group(1) if match else None
                    else:
                        found = el.select_one(selector)
                        record[field_name] = found.text.strip() if found and found.text else None
                except Exception as e:
                    logger.warning(f"Error extracting '{field_name}' with selector '{selector}': {str(e)}")
                    record[field_name] = None
            
            if any(v is not None for v in record.values()):
                results.append(record)
        
        logger.info(f"Extracted {len(results)} records from {len(elements)} elements")
        return results
    
    def scrape(self, url: str, selectors: Dict[str, str]) -> List[Dict[str, Any]]:
        """Main scraping method - fetch and extract."""
        logger.info(f"Starting scrape of {url} using {self.method} with selectors: {selectors}")
        html = self.fetch(url)
        results = self.extract(html, selectors)
        logger.info(f"Scrape completed: {len(results)} records")
        return results
    
    def close(self):
        """Cleanup resources."""
        if self._playwright_browser:
            self._playwright_browser.close()


def parse_price(price_str: str) -> Optional[float]:
    """Parse price string to float."""
    if not price_str:
        return None
    cleaned = price_str.replace(',', '').replace('$', '').strip()
    try:
        return float(cleaned)
    except ValueError:
        return None
