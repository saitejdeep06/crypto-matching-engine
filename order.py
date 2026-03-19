import uuid
import time

class Order:
    def __init__(self, symbol, side, order_type, quantity, price=None):
        self.id = str(uuid.uuid4())
        self.symbol = symbol
        self.side = side
        self.type = order_type
        self.quantity = quantity
        self.price = price
        self.timestamp = time.time()