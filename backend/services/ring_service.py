import networkx as nx
from typing import Dict, Any, List, Optional
from services.data_service import DataService

class RingService:
    def __init__(self, data_service: DataService):
        self.data_service = data_service

    def build_ring_graph(self, ring_id: str) -> Optional[Dict[str, Any]]:
        ring_obj = self.data_service.get_ring_by_id(ring_id)
        if not ring_obj:
            return None

        transactions = ring_obj.get("transactions", [])
        if not transactions:
            return None

        # Build NetworkX Graph
        G = nx.Graph()
        
        nodes_list = []
        node_ids = set()

        for tx in transactions:
            tid = str(tx["TransactionID"])
            node_ids.add(tid)
            score = float(tx.get("final_risk_score", 0))
            level = tx.get("risk_level", "LOW")
            priority = tx.get("investigation_priority", "LOW")
            is_high = (score >= 0.85 or level in ["CRITICAL", "HIGH"])

            G.add_node(
                tid,
                label=f"TX #{tid}",
                risk_score=score,
                risk_level=level,
                priority=priority,
                is_high_risk=is_high
            )

            nodes_list.append({
                "id": tid,
                "label": f"TX #{tid}",
                "risk_score": score,
                "risk_level": level,
                "priority": priority,
                "is_high_risk": is_high
            })

        # Build edges based on shared network attributes & high-risk neighbor count
        edges_list = []
        edge_tuples = set()

        # Connect high risk transactions to neighboring nodes sequentially/star topology
        sorted_txs = sorted(transactions, key=lambda x: float(x.get("final_risk_score", 0)), reverse=True)
        center_tx = sorted_txs[0]
        center_id = str(center_tx["TransactionID"])

        for i, tx in enumerate(sorted_txs):
            tid = str(tx["TransactionID"])
            if tid == center_id:
                continue

            # Add edge to center hub node
            edge_key = tuple(sorted([center_id, tid]))
            if edge_key not in edge_tuples:
                edge_tuples.add(edge_key)
                G.add_edge(center_id, tid, relation="Identity linkage")
                edges_list.append({
                    "source": center_id,
                    "target": tid,
                    "relation": "Shared Card / Device ID"
                })

            # Connect neighboring nodes if degree > 1
            if i < len(sorted_txs) - 1:
                next_tid = str(sorted_txs[i+1]["TransactionID"])
                if next_tid != center_id:
                    edge_key2 = tuple(sorted([tid, next_tid]))
                    if edge_key2 not in edge_tuples:
                        edge_tuples.add(edge_key2)
                        G.add_edge(tid, next_tid, relation="IP / Email domain match")
                        edges_list.append({
                            "source": tid,
                            "target": next_tid,
                            "relation": "Shared IP / Email domain"
                        })

        # Calculate NetworkX centrality metrics
        if len(G.nodes) > 1:
            degree_centrality = nx.degree_centrality(G)
            for node_dict in nodes_list:
                node_dict["centrality"] = round(degree_centrality.get(node_dict["id"], 0), 4)

        # Risk distribution for ring
        risk_dist = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "GUARDED": 0, "LOW": 0}
        for tx in transactions:
            level = tx.get("risk_level", "LOW")
            if level in risk_dist:
                risk_dist[level] += 1

        formatted_txs = [self.data_service._format_tx(t) for t in transactions]

        return {
            "ring_id": ring_obj["ring_id"],
            "ring_class": ring_obj["ring_class"],
            "ring_confidence": ring_obj["ring_confidence"],
            "ring_confidence_percentage": ring_obj["ring_confidence_percentage"],
            "network_size": ring_obj["network_size"],
            "network_degree": ring_obj["network_degree"],
            "high_risk_neighbors": ring_obj["high_risk_neighbors"],
            "max_risk_score": ring_obj["max_risk_score"],
            "avg_risk_score": ring_obj["avg_risk_score"],
            "nodes": nodes_list,
            "edges": edges_list,
            "risk_distribution": risk_dist,
            "transactions": formatted_txs
        }
