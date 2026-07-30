from fastapi import FastAPI
app = FastAPI()

@app.get("/users/{uid}")
def get_user(uid: int):
    return {"id": uid, "name": "demo"}
