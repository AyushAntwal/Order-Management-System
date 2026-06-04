from sqlalchemy.orm import Session
from sqlalchemy import func
from . import models, schemas

# --- Product CRUD ---

def get_product(db: Session, product_id: int):
    return db.query(models.Product).filter(models.Product.id == product_id).first()

def get_product_by_sku(db: Session, sku: str):
    return db.query(models.Product).filter(models.Product.sku == sku).first()

def get_products(db: Session):
    return db.query(models.Product).order_by(models.Product.name).all()

def create_product(db: Session, product: schemas.ProductCreate):
    # Check if SKU is unique
    existing = get_product_by_sku(db, product.sku)
    if existing:
        raise ValueError(f"Product SKU/code '{product.sku}' must be unique.")
    
    db_product = models.Product(
        name=product.name,
        sku=product.sku,
        price=product.price,
        quantity=product.quantity
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

def update_product(db: Session, product_id: int, product_data: schemas.ProductUpdate):
    db_product = get_product(db, product_id)
    if not db_product:
        return None
    
    # Check SKU uniqueness if it is changing
    if db_product.sku != product_data.sku:
        existing = get_product_by_sku(db, product_data.sku)
        if existing:
            raise ValueError(f"Product SKU/code '{product_data.sku}' is already in use.")
            
    db_product.name = product_data.name
    db_product.sku = product_data.sku
    db_product.price = product_data.price
    db_product.quantity = product_data.quantity
    
    db.commit()
    db.refresh(db_product)
    return db_product

def delete_product(db: Session, product_id: int):
    db_product = get_product(db, product_id)
    if not db_product:
        return None
    db.delete(db_product)
    db.commit()
    return db_product


# --- Customer CRUD ---

def get_customer(db: Session, customer_id: int):
    return db.query(models.Customer).filter(models.Customer.id == customer_id).first()

def get_customer_by_email(db: Session, email: str):
    return db.query(models.Customer).filter(models.Customer.email == email).first()

def get_customers(db: Session):
    return db.query(models.Customer).order_by(models.Customer.name).all()

def create_customer(db: Session, customer: schemas.CustomerCreate):
    # Check if email is unique
    existing = get_customer_by_email(db, customer.email)
    if existing:
        raise ValueError(f"Customer email '{customer.email}' must be unique.")
        
    db_customer = models.Customer(
        name=customer.name,
        email=customer.email,
        phone=customer.phone
    )
    db.add(db_customer)
    db.commit()
    db.refresh(db_customer)
    return db_customer

def delete_customer(db: Session, customer_id: int):
    db_customer = get_customer(db, customer_id)
    if not db_customer:
        return None
    db.delete(db_customer)
    db.commit()
    return db_customer


# --- Order CRUD ---

def get_order(db: Session, order_id: int):
    return db.query(models.Order).filter(models.Order.id == order_id).first()

def get_orders(db: Session):
    return db.query(models.Order).order_by(models.Order.created_at.desc()).all()

def create_order(db: Session, order: schemas.OrderCreate):
    # Verify customer exists
    customer = get_customer(db, order.customer_id)
    if not customer:
        raise ValueError(f"Customer with ID {order.customer_id} does not exist.")
        
    total_amount = 0.0
    order_items_to_create = []
    
    # Process items and validate stock in a single transaction
    for item in order.items:
        product = get_product(db, item.product_id)
        if not product:
            raise ValueError(f"Product with ID {item.product_id} does not exist.")
            
        if product.quantity < item.quantity:
            raise ValueError(
                f"Insufficient stock for product '{product.name}' (SKU: {product.sku}). "
                f"Requested: {item.quantity}, Available: {product.quantity}."
            )
            
        # Deduct stock
        product.quantity -= item.quantity
        
        # Calculate subtotal
        subtotal = product.price * item.quantity
        total_amount += subtotal
        
        # Prepare OrderItem database object
        db_item = models.OrderItem(
            product_id=product.id,
            quantity=item.quantity,
            unit_price=product.price
        )
        order_items_to_create.append(db_item)
        
    # Create the Order
    db_order = models.Order(
        customer_id=order.customer_id,
        total_amount=total_amount
    )
    db.add(db_order)
    db.flush() # Flush to generate the order ID
    
    # Associate items with the order
    for db_item in order_items_to_create:
        db_item.order_id = db_order.id
        db.add(db_item)
        
    db.commit()
    db.refresh(db_order)
    return db_order

def delete_order(db: Session, order_id: int):
    db_order = get_order(db, order_id)
    if not db_order:
        return None
        
    # Restore stock for each item in the order being deleted/cancelled
    for item in db_order.items:
        product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
        if product:
            product.quantity += item.quantity
            
    db.delete(db_order)
    db.commit()
    return db_order


# --- Dashboard Statistics ---

def get_dashboard_stats(db: Session, low_stock_threshold: int = 5):
    total_products = db.query(func.count(models.Product.id)).scalar() or 0
    total_customers = db.query(func.count(models.Customer.id)).scalar() or 0
    total_orders = db.query(func.count(models.Order.id)).scalar() or 0
    
    low_stock_products = (
        db.query(models.Product)
        .filter(models.Product.quantity <= low_stock_threshold)
        .order_by(models.Product.quantity.asc())
        .all()
    )
    
    return {
        "total_products": total_products,
        "total_customers": total_customers,
        "total_orders": total_orders,
        "low_stock_products": low_stock_products
    }
