"""
ID Generator Utility
Generates human-readable, short IDs with relevant prefixes
Format: PREFIX-YYYYMMDD-####
"""
from datetime import datetime
from app.firebase import get_db

class IDGenerator:
    """Generate human-readable IDs with component-specific prefixes"""
    
    PREFIXES = {
        'reservation': 'RES',
        'restaurant': 'REST',
        'patron': 'USR',
        'staff': 'STF',
        'chef': 'CHF',
        'manager': 'MGR',
        'owner': 'OWN',
        'admin': 'ADM',
        'dish': 'DISH',
        'menu': 'MENU',
        'order': 'ORD',
        'payment': 'PAY',
        'message': 'MSG',
        'table': 'TBL'
    }
    
    @staticmethod
    def generate(component_type):
        """
        Generate a new ID for the given component type
        
        Args:
            component_type (str): Type of component (e.g., 'reservation', 'restaurant')
            
        Returns:
            str: Generated ID (e.g., 'RES-20251210-0001')
        """
        prefix = IDGenerator.PREFIXES.get(component_type.lower(), 'GEN')
        date_str = datetime.now().strftime('%Y%m%d')
        
        # Get next sequence number from Firebase
        db = get_db()
        counter_ref = db.child('id_counters').child(component_type).child(date_str)
        
        try:
            current_count = counter_ref.get()
            count_val = current_count.val() if hasattr(current_count, 'val') else current_count
            next_num = (count_val or 0) + 1
            
            # Update counter
            counter_ref.set(next_num)
            
            # Format: PREFIX-YYYYMMDD-####
            return f"{prefix}-{date_str}-{next_num:04d}"
        except Exception as e:
            # Fallback to timestamp-based if Firebase fails
            timestamp = int(datetime.now().timestamp() * 1000) % 10000
            return f"{prefix}-{date_str}-{timestamp:04d}"
    
    @staticmethod
    def parse(id_string):
        """
        Parse an ID string to extract components
        
        Args:
            id_string (str): ID to parse (e.g., 'RES-20251210-0001')
            
        Returns:
            dict: {'prefix': 'RES', 'date': '20251210', 'sequence': '0001'}
        """
        try:
            parts = id_string.split('-')
            if len(parts) == 3:
                return {
                    'prefix': parts[0],
                    'date': parts[1],
                    'sequence': parts[2]
                }
        except:
            pass
        return None
    
    @staticmethod
    def get_component_type(id_string):
        """Get component type from ID prefix"""
        parsed = IDGenerator.parse(id_string)
        if parsed:
            prefix = parsed['prefix']
            for comp_type, comp_prefix in IDGenerator.PREFIXES.items():
                if comp_prefix == prefix:
                    return comp_type
        return None
