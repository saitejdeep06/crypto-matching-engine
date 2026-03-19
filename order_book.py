from sortedcontainers import SortedDict
from collections import deque

class OrderBook:
    def __init__(self):
        self.bids = SortedDict(lambda x: -x)
        self.asks = SortedDict()

    def add_order(self, order):
        book = self.bids if order.side == "buy" else self.asks

        if order.price not in book:
            book[order.price] = deque()

        book[order.price].append(order)

    def remove_empty(self, book, price):
        if not book[price]:
            del book[price]

    def get_best_bid(self):
        return next(iter(self.bids)) if self.bids else None

    def get_best_ask(self):
        return next(iter(self.asks)) if self.asks else None

    # ✅ BBO
    def get_bbo(self):
        return {
            "best_bid": self.get_best_bid(),
            "best_ask": self.get_best_ask()
        }

    # ✅ Order Book Depth
    def get_depth(self, levels=10):
        bids = []
        asks = []

        for price in list(self.bids.keys())[:levels]:
            total_qty = sum(o.quantity for o in self.bids[price])
            bids.append([price, total_qty])

        for price in list(self.asks.keys())[:levels]:
            total_qty = sum(o.quantity for o in self.asks[price])
            asks.append([price, total_qty])

        return {
            "bids": bids,
            "asks": asks
        }