from fastapi import APIRouter, Query
from models.schemas import SearchResponse, SearchResultItem

router = APIRouter(prefix="/search", tags=["Search"])

@router.get("", response_model=SearchResponse)
def search_global(q: str = Query("", min_length=1)):
    from main import data_service
    results = data_service.global_search(q)
    return SearchResponse(
        query=q,
        results=[SearchResultItem(**r) for r in results]
    )
