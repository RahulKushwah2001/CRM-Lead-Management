"""Fill the database with example employees and leads for a demo.

Run from the backend folder:  python seed.py
It clears the leads and employees collections first.
"""
import os
from datetime import datetime, timedelta, timezone

from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()
client = MongoClient(os.getenv("MONGODB_URI", "mongodb://localhost:27017"))
db = client[os.getenv("MONGODB_DB", "crm_leads")]

db.leads.delete_many({})
db.employees.delete_many({})

ids = {}
for name in ["Asha Verma", "Rohan Mehta", "Priya Nair"]:
    ids[name] = str(db.employees.insert_one({"name": name}).inserted_id)

now = datetime.now(timezone.utc)
# name, phone, email, source, status, employee, days ago
rows = [
    ("Vikram Malhotra", "+91 98110 24567", "vikram@malhotratraders.in", "Website", "New", "Asha Verma", 1),
    ("Sneha Kapoor", "+91 99100 38812", "sneha.kapoor@gmail.com", "Referral", "Interested", "Rohan Mehta", 2),
    ("Arjun Reddy", "+91 90040 77123", "arjun@reddyconstructions.com", "Event", "Converted", "Asha Verma", 7),
    ("Meera Iyer", "+91 98450 11902", "meera.iyer@outlook.com", "Social media", "Follow-up", "Priya Nair", 3),
    ("Karan Singh", "+91 97180 64420", "karan@singhlogistics.in", "Cold call", "New", None, 0),
    ("Divya Menon", "+91 94470 55081", "divya.menon@yahoo.com", "Website", "Converted", "Rohan Mehta", 11),
    ("Imran Sheikh", "+91 98200 90135", "imran@sheikhfoods.in", "Walk-in", "Interested", "Priya Nair", 4),
    ("Neha Gupta", "+91 99710 28846", "neha.gupta@guptaassociates.com", "Referral", "Follow-up", "Asha Verma", 5),
    ("Rahul Deshmukh", "+91 98230 41377", "rahul.d@deshmukhgroup.in", "Website", "New", "Rohan Mehta", 0),
    ("Ananya Bose", "+91 98300 66218", "ananya.bose@gmail.com", "Social media", "Interested", None, 6),
]
db.leads.insert_many(
    [
        {
            "name": n,
            "phone": p,
            "email": e,
            "source": s,
            "status": st,
            "assigned_to": ids[emp] if emp else None,
            "created_at": now - timedelta(days=d),
        }
        for n, p, e, s, st, emp, d in rows
    ]
)
print(f"Seeded {len(ids)} employees and {len(rows)} leads into '{db.name}'.")
