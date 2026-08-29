import math
from typing import Optional
from fastapi import APIRouter, Query, HTTPException, Path
from models.schemas import RingPaginatedResponse, RingItem, RingDetail

router = APIRouter(prefix="/rings", tags=["Abuse Rings"])

@router.get("", response_model=RingPaginatedResponse)
def get_rings(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    ring_class: Optional[str] = None,
    min_size: Optional[int] = None,
    sort_by: str = Query("max_risk_score"),
    sort_order: str = Query("desc")
):
    from main import data_service
    items, total = data_service.get_rings(
        page=page,
        limit=limit,
        ring_class=ring_class,
        min_size=min_size,
        sort_by=sort_by,
        sort_order=sort_order
    )

    total_pages = math.ceil(total / limit) if total > 0 else 1

    return RingPaginatedResponse(
        items=[RingItem(**i) for i in items],
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages
    )

@router.get("/statistics")
def get_ring_statistics():
    from main import data_service
    summary = data_service.dashboard_summary_raw
    return {
        "critical_rings": summary.get("critical_rings", 61),
        "high_rings": summary.get("high_rings", 783),
        "suspicious_networks": summary.get("suspicious_networks", 2921),
        "linked_transactions": summary.get("linked_transactions", 3973),
        "isolated_transactions": summary.get("isolated_transactions", 110370),
        "total_active_rings": len(data_service.rings_list)
    }

@router.get("/{ring_id}", response_model=RingDetail)
def get_ring_detail(ring_id: str = Path(...)):
    from main import ring_service
    detail = ring_service.build_ring_graph(ring_id)
    if not detail:
        raise HTTPException(status_code=404, detail=f"Abuse Ring {ring_id} not found")

    return RingDetail(**detail)
