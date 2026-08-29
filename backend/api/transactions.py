import math
from typing import Optional, List
from fastapi import APIRouter, Query, HTTPException, Path
from models.schemas import (
    TransactionPaginatedResponse,
    TransactionItem,
    TransactionActionRequest,
    TransactionActionResponse
)

router = APIRouter(prefix="/transactions", tags=["Transactions"])

@router.get("", response_model=TransactionPaginatedResponse)
def get_transactions(
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=500),
    search: Optional[str] = None,
    risk_level: Optional[str] = None,
    priority: Optional[str] = None,
    ring_class: Optional[str] = None,
    min_score: Optional[float] = None,
    max_score: Optional[float] = None,
    sort_by: str = Query("final_risk_score"),
    sort_order: str = Query("desc")
):
    from main import data_service, investigation_service
    items, total = data_service.get_transactions(
        page=page,
        limit=limit,
        search=search,
        risk_level=risk_level,
        priority=priority,
        ring_class=ring_class,
        min_score=min_score,
        max_score=max_score,
        sort_by=sort_by,
        sort_order=sort_order
    )

    # Attach analyst statuses
    for item in items:
        actions = investigation_service.get_transaction_actions(item["TransactionID"])
        item["analyst_status"] = actions.get("current_status", "UNREVIEWED")

    total_pages = math.ceil(total / limit) if total > 0 else 1

    return TransactionPaginatedResponse(
        items=[TransactionItem(**i) for i in items],
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages
    )

@router.get("/count")
def get_transactions_count(
    risk_level: Optional[str] = None,
    priority: Optional[str] = None
):
    from main import data_service
    _, total = data_service.get_transactions(limit=1, risk_level=risk_level, priority=priority)
    return {"total": total}

@router.get("/high-risk", response_model=List[TransactionItem])
def get_high_risk_transactions(limit: int = Query(20, ge=1, le=100)):
    from main import data_service, investigation_service
    items = data_service.get_high_risk_transactions(limit=limit)
    for item in items:
        actions = investigation_service.get_transaction_actions(item["TransactionID"])
        item["analyst_status"] = actions.get("current_status", "UNREVIEWED")
    return [TransactionItem(**i) for i in items]

@router.get("/{transaction_id}", response_model=TransactionItem)
def get_transaction_detail(transaction_id: str = Path(...)):
    from main import data_service, investigation_service
    item = data_service.get_transaction_by_id(transaction_id)
    if not item:
        raise HTTPException(status_code=404, detail=f"Transaction #{transaction_id} not found")

    actions = investigation_service.get_transaction_actions(transaction_id)
    item["analyst_status"] = actions.get("current_status", "UNREVIEWED")
    item["actions_history"] = actions.get("history", [])

    return TransactionItem(**item)

@router.post("/{transaction_id}/action", response_model=TransactionActionResponse)
def record_analyst_action(
    transaction_id: str = Path(...),
    payload: TransactionActionRequest = ...
):
    from main import data_service, investigation_service
    item = data_service.get_transaction_by_id(transaction_id)
    if not item:
        raise HTTPException(status_code=404, detail=f"Transaction #{transaction_id} not found")

    result = investigation_service.record_action(
        transaction_id=transaction_id,
        status=payload.status,
        notes=payload.notes or "",
        analyst_id=payload.analyst_id or "Analyst-1"
    )

    return TransactionActionResponse(**result)
