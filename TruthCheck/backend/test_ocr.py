
from services.image_ocr import extract_text_from_image

image_path = input("Enter image path: ")

try:
    extracted_text = extract_text_from_image(image_path)

    print("\n========== EXTRACTED IMAGE TEXT ==========")

    print(extracted_text)

except Exception as e:
    print("Error:", e)
