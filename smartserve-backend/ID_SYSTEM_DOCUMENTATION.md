# SmartServe ID System Documentation

## Overview
The system now uses human-readable, short IDs instead of UUIDs for better usability and debugging.

## ID Format
```
PREFIX-YYYYMMDD-####
```

**Components:**
- `PREFIX`: 3-4 letter component identifier
- `YYYYMMDD`: Date (e.g., 20251210)
- `####`: 4-digit sequential number (0001, 0002, etc.)

## ID Prefixes

| Component | Prefix | Example |
|-----------|--------|---------|
| Reservations | `RES` | `RES-20251210-0001` |
| Restaurants | `REST` | `REST-20251210-0001` |
| Patrons/Users | `USR` | `USR-20251210-0001` |
| Staff | `STF` | `STF-20251210-0001` |
| Chefs | `CHF` | `CHF-20251210-0001` |
| Managers | `MGR` | `MGR-20251210-0001` |
| Owners | `OWN` | `OWN-20251210-0001` |
| Admins | `ADM` | `ADM-20251210-0001` |
| Dishes | `DISH` | `DISH-20251210-0001` |
| Menus | `MENU` | `MENU-20251210-0001` |
| Orders | `ORD` | `ORD-20251210-0001` |
| Payments | `PAY` | `PAY-20251210-0001` |
| Messages | `MSG` | `MSG-20251210-0001` |
| Tables | `TBL` | `TBL-20251210-0001` |

## Usage

### Generating New IDs

```python
from app.utils.id_generator import IDGenerator

# Generate a reservation ID
reservation_id = IDGenerator.generate('reservation')
# Returns: RES-20251210-0001

# Generate a restaurant ID
restaurant_id = IDGenerator.generate('restaurant')
# Returns: REST-20251210-0001
```

### Parsing IDs

```python
from app.utils.id_generator import IDGenerator

# Parse an ID
parsed = IDGenerator.parse('RES-20251210-0001')
# Returns: {'prefix': 'RES', 'date': '20251210', 'sequence': '0001'}

# Get component type from ID
component_type = IDGenerator.get_component_type('RES-20251210-0001')
# Returns: 'reservation'
```

## Migration

### Migrating Existing Data

To convert existing UUIDs to readable IDs:

```bash
cd smartserve-backend
python migrate_ids_to_readable.py
```

This will:
1. Generate new readable IDs for all existing entities
2. Create a mapping in Firebase (`id_mapping` node)
3. Preserve old UUIDs for backward compatibility

### Backward Compatibility

- Old UUIDs will continue to work through the mapping
- New entities automatically use readable IDs
- APIs accept both old and new ID formats

## Benefits

1. **Human-Readable**: Easy to read and communicate
   - ❌ Old: `6c244f78-bbed-4926-9864-e2bb59ee52e2`
   - ✅ New: `RES-20251210-0001`

2. **Sortable**: IDs are naturally sorted by date and sequence

3. **Identifiable**: Prefix immediately shows what type of entity it is

4. **Short**: Much shorter than UUIDs (17 chars vs 36 chars)

5. **Debuggable**: Easy to track and reference in logs and support

## Implementation Status

### ✅ Completed
- ID Generator utility created
- Migration script created
- Updated controllers:
  - ReservationController
  - RestaurantController
  - DishController
  - MenuController
  - MessageController

### 🔄 Remaining
- Update frontend to display new IDs
- Update mobile app to use new IDs
- Migrate existing data (run migration script)
- Update API documentation

## Notes

- Sequential numbers reset daily (per date)
- Counters stored in Firebase at `id_counters/{component_type}/{date}`
- Fallback to timestamp-based if Firebase counter fails
- File uploads still use UUIDs for uniqueness
