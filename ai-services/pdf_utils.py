# PDF utility functions. Converts PDF pages to image arrays for further processing.
from pdf2image import convert_from_path
import numpy as np


def pdf_to_images(pdf_path):
    """
    Converts PDF pages to image arrays
    """
    images = convert_from_path(pdf_path)

    image_arrays = []

    for img in images:
        image_arrays.append(np.array(img))

    return image_arrays