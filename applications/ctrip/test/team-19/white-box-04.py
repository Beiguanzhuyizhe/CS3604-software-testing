"""REQ-3.8/3.9: payment must enforce its own order deadline.

Standard-library-only white-box test. Runs actual dispatch functions against an
in-memory database; only now_real is controlled. No source or stored DB edits.
"""
import importlib.util
from pathlib import Path
import sqlite3
import unittest
from unittest.mock import patch

source = Path(__file__).resolve().parents[2] / 'backend' / 'app.py'
spec = importlib.util.spec_from_file_location('ctrip_under_test', source)
app = importlib.util.module_from_spec(spec)
spec.loader.exec_module(app)


class PaymentDeadlineTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(':memory:')
        self.db.row_factory = sqlite3.Row
        self.addCleanup(self.db.close)
        self.now = 1_800_000_000.0
        self.clock = patch.object(app, 'now_real', side_effect=lambda: self.now)
        self.clock.start()
        self.addCleanup(self.clock.stop)
        self.order = self.call('orders.create', {
            'flight': {'number': 'JD5162', 'date': '2026-07-21',
                       'origin': 'Chengdu', 'destination': 'Guangzhou',
                       'airline': 'Other airline', 'departure': '09:00',
                       'fare': 460, 'taxes': 70},
            'passengers': ['Wang Wu'], 'passenger_count': 1,
            'services': [], 'total': 530, 'contact_mobile': '13800000014',
        })['order']

    def call(self, action, data=None):
        return app.dispatch(action, data or {}, 'team19-isolated-session', self.db)

    def pay(self):
        return self.call('orders.pay', {'number': self.order['number'], 'method': 'Alipay'})

    def test_expired_order_cannot_be_paid_without_intermediate_read(self):
        # Simulates leaving the cashier open until its actual deadline passes.
        self.now = self.order['expires_at'] + 1
        try:
            result = self.pay()
        except ValueError:
            return  # Rejecting payment is correct; no particular error text required.
        print({'expires_at': self.order['expires_at'], 'now': self.now,
               'payment_status': result['order']['payment_status']}, flush=True)
        self.assertNotEqual(result['order']['payment_status'], 'Paid',
                            'Expired order accepted payment without an intervening orders.get/list')


if __name__ == '__main__':
    unittest.main(verbosity=2)
