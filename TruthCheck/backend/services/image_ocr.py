
import pytesseract
from PIL import Image, ImageEnhance, ImageFilter
from pathlib import Path


# Tesseract installation path for Windows
TESSERACT_PATH = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

if Path(TESSERACT_PATH).exists():
    pytesseract.pytesseract.tesseract_cmd = TESSERACT_PATH


def extract_text_from_image(image_path):
    """
    Extract text from an uploaded image using OCR.
    """

    image_path = Path(image_path)

    if not image_path.exists():
        raise FileNotFoundError("Image file not found.")

    allowed_extensions = [".png", ".jpg", ".jpeg", ".webp"]

    if image_path.suffix.lower() not in allowed_extensions:
        raise ValueError("Unsupported image format.")

    try:
        # Open image
        image = Image.open(image_path)

        # Convert image to RGB
        image = image.convert("RGB")

        # Convert to grayscale
        image = image.convert("L")

        # Improve image quality
        image = ImageEnhance.Contrast(image).enhance(2)

        image = ImageEnhance.Sharpness(image).enhance(2)

        image = image.filter(ImageFilter.SHARPEN)

        # Extract text
        extracted_text = pytesseract.image_to_string(
            image,
            config="--oem 3 --psm 6"
        )

        extracted_text = extracted_text.strip()

        if not extracted_text:
            raise ValueError(
                "No readable text found in the uploaded image."
            )

        return extracted_text

    except pytesseract.TesseractNotFoundError:
        raise RuntimeError(
            "Tesseract OCR is not installed or its path is incorrect."
        )

    except Exception as e:
        raise RuntimeError(
            f"Image text extraction failed: {str(e)}"
        )
