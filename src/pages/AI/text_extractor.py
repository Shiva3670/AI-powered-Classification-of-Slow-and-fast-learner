import os
import requests
from bs4 import BeautifulSoup
from PyPDF2 import PdfReader
from pptx import Presentation
import sys
import json

def extract_text_from_pdf(file_path):
    """Extract text from PDF file"""
    try:
        reader = PdfReader(file_path)
        text = ""
        for page in reader.pages:
            text += page.extract_text() + "\n"
        return text.strip()
    except Exception as e:
        print(f"Error extracting PDF text: {e}", file=sys.stderr)
        return ""

def extract_text_from_ppt(file_path):
    """Extract text from PowerPoint file"""
    try:
        prs = Presentation(file_path)
        text = ""
        for slide in prs.slides:
            for shape in slide.shapes:
                if hasattr(shape, "text"):
                    text += shape.text + "\n"
        return text.strip()
    except Exception as e:
        print(f"Error extracting PPT text: {e}", file=sys.stderr)
        return ""

def extract_text_from_txt(file_path):
    """Extract text from TXT file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            return file.read().strip()
    except Exception as e:
        print(f"Error reading TXT file: {e}", file=sys.stderr)
        return ""

def extract_text_from_url(url):
    """Extract text content from web URL"""
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()

        soup = BeautifulSoup(response.content, 'html.parser')

        # Remove script and style elements
        for script in soup(["script", "style"]):
            script.decompose()

        # Get text from main content areas
        content_selectors = ['main', 'article', '.content', '#content', '.post', '.entry']
        text = ""

        for selector in content_selectors:
            content = soup.select_one(selector)
            if content:
                text = content.get_text(separator='\n', strip=True)
                break

        # If no specific content area found, get all paragraph text
        if not text:
            paragraphs = soup.find_all('p')
            text = '\n'.join([p.get_text(strip=True) for p in paragraphs if p.get_text(strip=True)])

        # Fallback to body text if still no content
        if not text:
            text = soup.body.get_text(separator='\n', strip=True) if soup.body else ""

        return text.strip()

    except Exception as e:
        print(f"Error extracting text from URL: {e}", file=sys.stderr)
        return ""

def extract_text(file_path=None, url=None):
    """Main function to extract text from file or URL"""
    if file_path and os.path.exists(file_path):
        file_ext = os.path.splitext(file_path)[1].lower()

        if file_ext == '.pdf':
            return extract_text_from_pdf(file_path)
        elif file_ext in ['.pptx', '.ppt']:
            return extract_text_from_ppt(file_path)
        elif file_ext == '.txt':
            return extract_text_from_txt(file_path)
        else:
            print(f"Unsupported file type: {file_ext}", file=sys.stderr)
            return ""

    elif url:
        return extract_text_from_url(url)

    else:
        print("No file path or URL provided", file=sys.stderr)
        return ""

if __name__ == "__main__":
    # Command line interface for testing
    try:
        if len(sys.argv) < 2:
            print("Usage: python text_extractor.py <file_path> or python text_extractor.py --url <url>")
            sys.exit(1)

        if sys.argv[1] == "--url" and len(sys.argv) > 2:
            url = sys.argv[2]
            text = extract_text(url=url)
        else:
            file_path = sys.argv[1]
            text = extract_text(file_path=file_path)

        print(json.dumps({"text": text}))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
