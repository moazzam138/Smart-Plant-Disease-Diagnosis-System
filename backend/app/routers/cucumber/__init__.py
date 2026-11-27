"""Cucumber API, built to the contract of the mobile app's cucumber module
(mobile/src/cucumber on branch mobile-cucumber-development).

  predict.py    POST /predict/cucumber, POST /cucumber/severity  Scan / Preview
  history.py    /cucumber/predictions (+ export)             History
  dashboard.py  /cucumber/stats, /insights, /risk, /model    Home, Insights
  farm.py       /cucumber/farm-settings                      Profile
  reference.py  /cucumber/diseases                           Result, Treatment, Library
"""
from fastapi import APIRouter

from app.routers.cucumber import dashboard, farm, history, predict, reference

PREDICT_PATH = predict.PREDICT_PATH
SEVERITY_PATH = predict.SEVERITY_PATH

router = APIRouter()
for module in (predict, history, dashboard, farm, reference):
    router.include_router(module.router)
