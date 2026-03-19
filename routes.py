from fastapi import APIRouter, WebSocket
from pydantic import BaseModel
from app.engine.matching_engine import MatchingEngine
from app.engine.order import Order
from app.api.websocket import orderbook_manager, trade_manager
import asyncio

router = APIRouter()
engine = MatchingEngine()


# =========================
# REQUEST MODEL
# =========================
class OrderRequest(BaseModel):
    symbol: str
    side: str
    order_type: str
    quantity: float
    price: float = None


# =========================
# PLACE ORDER (REST)
# =========================
@router.post("/order")
def place_order(req: OrderRequest):
    order = Order(
        req.symbol,
        req.side,
        req.order_type,
        req.quantity,
        req.price
    )

    trades = engine.match(order)

    # 🔥 SEND TRADE DATA (WebSocket)
    for t in trades:
        asyncio.create_task(trade_manager.broadcast(t.to_dict()))

    # 🔥 SEND ORDERBOOK UPDATE
    asyncio.create_task(
        orderbook_manager.broadcast(engine.order_book.get_depth())
    )

    return {
        "order_id": order.id,
        "trades": [t.to_dict() for t in trades]
    }


# =========================
# BBO API
# =========================
@router.get("/bbo")
def get_bbo():
    return engine.order_book.get_bbo()


# =========================
# ORDERBOOK DEPTH
# =========================
@router.get("/orderbook")
def get_orderbook():
    return engine.order_book.get_depth()


# =========================
# WEBSOCKET: ORDERBOOK
# =========================
@router.websocket("/ws/orderbook")
async def orderbook_ws(websocket: WebSocket):
    await orderbook_manager.connect(websocket)
    try:
        while True:
            data = engine.order_book.get_depth()
            await websocket.send_json(data)
            await asyncio.sleep(1)  # prevent spam
    except:
        orderbook_manager.disconnect(websocket)


# =========================
# WEBSOCKET: TRADES
# =========================
@router.websocket("/ws/trades")
async def trades_ws(websocket: WebSocket):
    await trade_manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except:
        trade_manager.disconnect(websocket)