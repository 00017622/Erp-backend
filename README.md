ERP Inventory & Sales Backend (NestJS)

This project is a simplified ERP backend built with NestJS + MongoDB.
It demonstrates core ERP concepts: products, inventory, purchase receipts, sales, and reporting.

The goal of this task is to show correct business logic, not UI.

Tech Stack

NestJS

MongoDB + Mongoose

Zod (DTO validation)

Swagger (API documentation)

Core Concepts
Product

Products define how stock is tracked, not how much stock exists.

Supported tracking types:

SIMPLE – quantity only

EXPIRABLE – quantity by expiration date

LOT_TRACKED – quantity by lot

SERIALIZED – unique serial numbers

VARIANT – parent product (not stockable)

 Variant products cannot be stocked or sold.

Inventory (Central Logic)

Inventory is handled by a single InventoryService.

It supports:

Increasing stock

Decreasing stock

Stock availability checks

Tracking-level enforcement

Inventory is stored in:

InventoryBalance – total quantity per product + warehouse

InventoryTracking – serial / lot / expiration details

Rules:

No negative stock

Serial numbers must be unique

Expiration / lot stock must exist

Variant products cannot have inventory

 Purchase Receipts

Purchase receipts represent inventory inflow.

Lifecycle

DRAFT → no stock impact

CONFIRMED → stock increases

CANCELLED → stock is reverted

Rules

Only DRAFT receipts can be confirmed

Only CONFIRMED receipts can be cancelled

Cancellation requires a reason

Stock is increased only on confirmation

Tracking rules are strictly enforced

 Cost is recorded on receipt, not payment.

 Sales

Sales represent inventory outflow.

Lifecycle

DRAFT → no stock impact

CONFIRMED → stock decreases

CANCELLED → stock is restored

Rules

Cannot confirm sale without sufficient stock

Tracking rules are enforced:

Serial numbers must exist and not be sold

Lot / expiration stock must be available

Confirmed sales are immutable

Cancellation requires a reason

 Dashboard (Read-only Reporting)

Dashboard APIs use aggregation only.
No business logic and no writes.

Available reports:

Inventory summary

Sales summary

Daily sales

Top products

Purchase summary

Rules:

Only CONFIRMED documents are included

Draft and cancelled documents are ignored

Reports never modify data

 Safety & Consistency

The system prevents:

Double confirmation

Negative stock

Invalid state transitions

Variant product stock usage

All stock mutations go through InventoryService to ensure consistency.

 Testing Focus

Key scenarios covered / supported:

Purchase confirm → stock increases

Sale confirm → stock decreases

Sale without stock → blocked

Cancel purchase → stock restored

Cancel sale → stock restored

Serial mismatch → blocked

 Why This Design

This project follows real ERP principles:

Stock ≠ Product

Documents control stock movement

Inventory logic is centralized

Reporting is separated from operations

The goal is correctness, clarity, and safety, not shortcuts.

 Final Notes

This implementation focuses on:

Business rules

Data consistency

Clear document lifecycles

It is intentionally minimal but structured in a way that can be safely extended.