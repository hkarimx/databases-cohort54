# 3.1 – SQL Normalization

## 1. What columns violate 1NF?

1NF says: each column must contain **atomic (single) values**, no lists.

In the given table the columns that violate 1NF are:

- `food_code` – contains multiple values in one cell (e.g. `C1, C2`)
- `food_description` – also contains multiple values in one cell
  that belong to different food items (e.g. `Curry, Cake`)

So: **`food_code` and `food_description` violate 1NF.**

---

## 2. What entities do you recognize that could be extracted?

From the table we can recognise at least these entities:

- **Member** – information about the club member
- **Dinner** – a specific dinner event for a member
- **Venue** – where the dinner takes place
- **Food** – the types of food served at a dinner

---

## 3. Name all the tables and columns that would make a 3NF solution

A 3NF-compliant design could be:

### `members`

- `member_id` (PK)
- `member_name`
- `member_address`

### `venues`

- `venue_code` (PK)
- `venue_description`

### `dinners`

- `dinner_id` (PK)
- `member_id` (FK → members.member_id)
- `dinner_date`
- `venue_code` (FK → venues.venue_code)

### `foods`

- `food_code` (PK)
- `food_description`

### `dinner_foods`  (link table, because one dinner has many foods)

- `dinner_id` (FK → dinners.dinner_id)
- `food_code` (FK → foods.food_code)
- **PK** on (`dinner_id`, `food_code`)
