import re

def classify_category(rubric_path: list[dict]) -> str:
    categories = {
        "Настольные игры": "Настольные игры",
        "Наборы для творчества": "Творчество и хобби",
        "Игрушки и игры": "Игрушки"
    }

    for rubric in reversed(rubric_path):
        name = rubric["name"]

        if name in categories:
            return categories[name]

    return "Другое"

def extract_min_age(description: str) -> int | None:
    match = re.search(
        r"от\s+(\d+)\s+(?:лет|года|год)\b",
        description,
        flags=re.IGNORECASE
    )

    if match:
        return int(match.group(1))

    return None