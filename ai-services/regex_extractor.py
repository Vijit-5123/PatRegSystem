import re

def extract_with_regex(text):

    results = {
        "creatinine": None,
        "egfr": None,
        "bun": None,
        "potassium": None,
        "hemoglobin": None,
        "albumin": None
    }

    lines = text.split("\n")

    latest_row = None

    for line in lines:

        # detect rows with date + numbers
        match = re.search(r"\d{4}-\d{2}-\d{2}\s+([\d\.]+\s+){5}[\d\.]+", line)

        if match:
            latest_row = line

    if latest_row:
        numbers = re.findall(r"\d+\.\d+|\d+", latest_row)

        if len(numbers) >= 7:
            results["creatinine"] = float(numbers[1])
            results["egfr"] = float(numbers[2])
            results["bun"] = float(numbers[3])
            results["potassium"] = float(numbers[4])
            results["hemoglobin"] = float(numbers[5])
            results["albumin"] = float(numbers[6])

    return results