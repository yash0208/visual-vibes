from fastapi import FastAPI
app = FastAPI()

@app.post("/orders")
def create_order(payload: dict):
    return {"id": 1, "status": "created"}
