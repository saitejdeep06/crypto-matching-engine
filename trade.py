import uuid
import time

class Trade:
    def __init__(self, symbol, price, quantity, aggressor_side, maker_id, taker_id):
        self.trade_id = str(uuid.uuid4())
        self.timestamp = time.time()
        self.symbol = symbol
        self.price = price
        self.quantity = quantity
        self.aggressor_side = aggressor_side
        self.maker_order_id = maker_id
        self.taker_order_id = taker_id

    def to_dict(self):
        return self.__dict__