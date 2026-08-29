import os
import json
from datetime import datetime
from typing import Dict, Any, List, Optional

class InvestigationService:
    def __init__(self, data_dir: str):
        self.data_dir = data_dir
        self.actions_file = os.path.join(self.data_dir, "analyst_actions.json")
        self.actions_store: Dict[str, Dict[str, Any]] = {}
        self._load_actions()

    def _load_actions(self):
        if os.path.exists(self.actions_file):
            try:
                with open(self.actions_file, "r") as f:
                    self.actions_store = json.load(f)
            except Exception as e:
                print(f"[InvestigationService] Error loading actions: {e}")
                self.actions_store = {}

    def _save_actions(self):
        try:
            with open(self.actions_file, "w") as f:
                json.dump(self.actions_store, f, indent=2)
        except Exception as e:
            print(f"[InvestigationService] Error saving actions: {e}")

    def record_action(self, transaction_id: str, status: str, notes: str = "", analyst_id: str = "Analyst-1") -> Dict[str, Any]:
        tid = str(transaction_id).strip()
        timestamp = datetime.utcnow().isoformat() + "Z"

        action_entry = {
            "status": status.upper(),
            "notes": notes,
            "analyst_id": analyst_id,
            "timestamp": timestamp
        }

        if tid not in self.actions_store:
            self.actions_store[tid] = {
                "current_status": status.upper(),
                "history": []
            }

        self.actions_store[tid]["current_status"] = status.upper()
        self.actions_store[tid]["history"].insert(0, action_entry)

        self._save_actions()

        return {
            "success": True,
            "transaction_id": tid,
            "analyst_status": status.upper(),
            "action": action_entry
        }

    def get_transaction_actions(self, transaction_id: str) -> Dict[str, Any]:
        tid = str(transaction_id).strip()
        if tid in self.actions_store:
            return self.actions_store[tid]
        return {
            "current_status": "UNREVIEWED",
            "history": []
        }
