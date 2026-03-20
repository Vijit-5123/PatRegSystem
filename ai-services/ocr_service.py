# OCR service for document processing
import easyocr
import numpy as np
from pdf_utils import pdf_to_images
from PIL import Image


# Initialize OCR reader once
reader = easyocr.Reader(['en'], gpu=False)


def extract_text_from_image(image_path):
    """
    Extract text from an image file
    """

    image = np.array(Image.open(image_path))

    results = reader.readtext(image)

    extracted_text = ""

    for (_, text, _) in results:
        extracted_text += text + "\n"

    return extracted_text


def extract_text_from_pdf(pdf_path):
    """
    Extract text from PDF by converting pages to images
    """

    images = pdf_to_images(pdf_path)

    extracted_text = ""

    for img in images:
        results = reader.readtext(img)

        for (_, text, _) in results:
            extracted_text += text + "\n"

    return extracted_text


def extract_text(file_path):
    """
    Detect file type automatically and run OCR
    """

    if file_path.lower().endswith(".pdf"):
        return extract_text_from_pdf(file_path)

    elif file_path.lower().endswith((".png", ".jpg", ".jpeg")):
        return extract_text_from_image(file_path)

    else:
        raise ValueError("Unsupported file type")