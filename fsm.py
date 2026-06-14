from transitions import Machine

# ---------- Product FSM ----------
class ProductFSM(object):
    states = ["in_stock", "low_stock", "out_of_stock", "restocking", "discontinued"]

    def __init__(self, stock):
        self.stock = stock
        self.state = "in_stock" if stock > 5 else ("low_stock" if stock > 0 else "out_of_stock")
        self.machine = Machine(model=self, states=ProductFSM.states, initial=self.state)

        # Transitions
        self.machine.add_transition("update_stock", "*", "in_stock", conditions="has_stock_gt5")
        self.machine.add_transition("update_stock", "*", "low_stock", conditions="has_stock_low")
        self.machine.add_transition("update_stock", "*", "out_of_stock", conditions="is_stock_zero")
        self.machine.add_transition("restock", "*", "restocking")
        self.machine.add_transition("discontinue", "*", "discontinued")

    # Guards
    def has_stock_gt5(self): return self.stock > 5
    def has_stock_low(self): return 0 < self.stock <= 5
    def is_stock_zero(self): return self.stock == 0


# ---------- Order FSM ----------
class OrderFSM(object):
    states = ["placed", "packed", "shipped", "delivered", "cancelled"]

    def __init__(self):
        self.machine = Machine(model=self, states=OrderFSM.states, initial="placed")

        # Transitions
        self.machine.add_transition("pack", "placed", "packed")
        self.machine.add_transition("ship", "packed", "shipped")
        self.machine.add_transition("deliver", "shipped", "delivered")
        self.machine.add_transition("cancel", ["placed", "packed"], "cancelled")
