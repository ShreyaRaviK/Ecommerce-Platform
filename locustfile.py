from locust import HttpUser, task, between

class EcommerceUser(HttpUser):
    wait_time = between(1, 5)

    @task
    def place_order(self):
        self.client.post("/api/order", json={"product_id": 1})
