from decimal import Decimal

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Product


def seed_if_empty(db: Session) -> None:
    total = db.scalar(select(func.count()).select_from(Product)) or 0
    if total > 0:
        return
    samples = [
        Product(
            name="Ноутбук Pro 15",
            description="15\" дисплей, 16 ГБ RAM, SSD 512 ГБ. Подходит для работы и учёбы.",
            price=Decimal("89990.00"),
            image="https://example.com/images/laptop-pro-15.jpg",
            category="Электроника",
        ),
        Product(
            name="Беспроводные наушники AirSound",
            description="Шумоподавление, 30 часов автономности, Bluetooth 5.3.",
            price=Decimal("7990.00"),
            image="https://example.com/images/airsound.jpg",
            category="Электроника",
        ),
        Product(
            name="Кофеварка капельная HomeBrew",
            description="Объём 1.2 л, таймер, подогрев подставки.",
            price=Decimal("5490.00"),
            image="https://example.com/images/homebrew.jpg",
            category="Бытовая техника",
        ),
        Product(
            name="Рюкзак Urban 28",
            description="28 литров, отделение для ноутбука, водоотталкивающая ткань.",
            price=Decimal("3290.00"),
            image="https://example.com/images/urban28.jpg",
            category="Аксессуары",
        ),
        Product(
            name="Настольная лампа LED Study",
            description="Регулировка яркости и цветовой температуры, USB-порт.",
            price=Decimal("1890.00"),
            image="https://example.com/images/led-study.jpg",
            category="Дом и интерьер",
        ),
    ]
    db.add_all(samples)
    db.commit()
