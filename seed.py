from db import users_ref, products_ref
import time

now = int(time.time())

# Users
"""
users_ref.set({
    "u001": {"name": "Shreya", "email": "shreya@example.com", "role": "customer", "createdAt": now},
    "u002": {"name": "Neha", "email": "Neha@example.com", "role": "admin", "createdAt": now}
})"""

# Products
products_ref.set({
    "p001": {
        "name": "Wireless Mouse",
        "sku": "WM-001",
        "price": 599,
        "stock": 10,
        "state": "in_stock",
        "description": "A smooth wireless mouse with ergonomic design.",
        "createdAt": now,
        "updatedAt": now
    },
    "p002": {
        "name": "Mechanical Keyboard",
        "sku": "KB-002",
        "price": 1499,
        "stock": 0,
        "state": "out_of_stock",
        "description": "RGB backlit keyboard with mechanical switches.",
        "createdAt": now,
        "updatedAt": now
    }
})


print("Database seeded ✅")
