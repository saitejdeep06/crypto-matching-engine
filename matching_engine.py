from app.engine.order_book import OrderBook
from app.engine.trade import Trade


class MatchingEngine:
    def __init__(self):
        self.order_book = OrderBook()

    def match(self, order):
        # FOK
        if order.type == "fok":
            if not self.can_fully_fill(order):
                return []

        if order.side == "buy":
            trades = self.match_buy(order)
        else:
            trades = self.match_sell(order)

        # IOC
        if order.type == "ioc":
            order.quantity = 0

        return trades

    def can_fully_fill(self, order):
        total = 0

        if order.side == "buy":
            for price in self.order_book.asks:
                if order.price is None or price <= order.price:
                    for o in self.order_book.asks[price]:
                        total += o.quantity
                        if total >= order.quantity:
                            return True
        else:
            for price in self.order_book.bids:
                if order.price is None or price >= order.price:
                    for o in self.order_book.bids[price]:
                        total += o.quantity
                        if total >= order.quantity:
                            return True

        return False

    def match_buy(self, order):
        trades = []

        while order.quantity > 0 and self.order_book.asks:
            best_ask = self.order_book.get_best_ask()

            if order.type != "market" and order.price < best_ask:
                break

            queue = self.order_book.asks[best_ask]
            best_order = queue[0]

            qty = min(order.quantity, best_order.quantity)

            trade = Trade(order.symbol, best_ask, qty, "buy", best_order.id, order.id)
            trades.append(trade)

            order.quantity -= qty
            best_order.quantity -= qty

            if best_order.quantity == 0:
                queue.popleft()
                self.order_book.remove_empty(self.order_book.asks, best_ask)

        if order.quantity > 0 and order.type == "limit":
            self.order_book.add_order(order)

        return trades

    def match_sell(self, order):
        trades = []

        while order.quantity > 0 and self.order_book.bids:
            best_bid = self.order_book.get_best_bid()

            if order.type != "market" and order.price > best_bid:
                break

            queue = self.order_book.bids[best_bid]
            best_order = queue[0]

            qty = min(order.quantity, best_order.quantity)

            trade = Trade(order.symbol, best_bid, qty, "sell", best_order.id, order.id)
            trades.append(trade)

            order.quantity -= qty
            best_order.quantity -= qty

            if best_order.quantity == 0:
                queue.popleft()
                self.order_book.remove_empty(self.order_book.bids, best_bid)

        if order.quantity > 0 and order.type == "limit":
            self.order_book.add_order(order)

        return trades