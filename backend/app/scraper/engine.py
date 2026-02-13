from bs4 import BeautifulSoup
from typing import Dict, Any, List, Optional
import cloudscraper
import re


class ScraperEngine:
    def __init__(self, use_browser: bool = True):
        self.use_browser = use_browser
        if use_browser:
            self.scraper = cloudscraper.create_scraper(
                browser={'browser': 'chrome', 'platform': 'windows', 'desktop': True}
            )
    
    def fetch(self, url: str) -> str:
        if self.use_browser:
            response = self.scraper.get(url, timeout=30)
            response.raise_for_status()
            return response.text
        else:
            import requests
            resp = requests.get(url, headers={"User-Agent": "Mozilla/5.0"}, timeout=30)
            resp.raise_for_status()
            return resp.text
    
    def extract(self, html: str, selectors: Dict[str, str]) -> List[Dict[str, Any]]:
        soup = BeautifulSoup(html, 'html.parser')
        results = []
        
        container_selector = selectors.get('_container', 'body')
        elements = soup.select(container_selector)
        
        if not elements:
            elements = [soup]
        
        item_selectors = {k: v for k, v in selectors.items() if not k.startswith('_')}
        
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
                except Exception:
                    record[field_name] = None
            if any(v is not None for v in record.values()):
                results.append(record)
        
        return results
    
    def scrape(self, url: str, selectors: Dict[str, str]) -> List[Dict[str, Any]]:
        html = self.fetch(url)
        return self.extract(html, selectors)


def parse_price(price_str: str) -> Optional[float]:
    if not price_str:
        return None
    cleaned = price_str.replace(',', '').replace('$', '').strip()
    try:
        return float(cleaned)
    except ValueError:
        return None
