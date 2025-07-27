# Calendar Configuration System

## Overview

The Calendar Configuration System provides a comprehensive CRUD setup for managing calendar type preferences throughout the school management system. Users can choose between three calendar types: English (AD), Nepali (BS), or Both calendars.

## Features

### Calendar Types

1. **AD (English Calendar)**
   - Shows only English (Gregorian) dates
   - Standard date picker with English numerals
   - Suitable for international schools or English-only environments

2. **BS (Nepali Calendar)**
   - Shows only Nepali (Bikram Sambat) dates
   - Custom date picker with Nepali script numerals
   - Ideal for Nepali language schools

3. **BOTH (Dual Calendar)**
   - Shows both English and Nepali dates simultaneously
   - English dates as primary, Nepali dates as secondary
   - Perfect for bilingual environments

### Key Components

#### Backend Components

1. **Database Model** (`server/models/calendar-config.model.js`)
   - Defines the CalendarConfig table structure
   - Supports tenant-based configuration

2. **Repository** (`server/repository/calendar-config.repository.js`)
   - Handles all database operations
   - CRUD operations for calendar configuration

3. **API Endpoint** (`src/pages/api/calendar-config.js`)
   - RESTful API for calendar configuration
   - Supports GET, POST, PUT, DELETE operations

#### Frontend Components

1. **SmartDatePickerComponent** (`src/shared/components/smart-date-picker.component.js`)
   - Automatically selects appropriate date picker based on configuration
   - Handles loading states and fallbacks

2. **EnglishDatePickerComponent** (`src/shared/components/english-date-picker.component.js`)
   - Standard English date picker
   - Uses Flowbite datepicker library

3. **NepaliDatePickerComponent** (`src/shared/components/nepali-date-picker.component.js`)
   - Custom Nepali date picker
   - Shows only Nepali script dates
   - Includes month navigation support

4. **Calendar Configuration Page** (`src/pages/settings/calendar-config.js`)
   - Full CRUD interface for calendar configuration
   - Live preview of selected calendar type
   - User-friendly settings interface

#### Services

1. **CalendarConfigService** (`src/services/calendar-config.service.js`)
   - Frontend service for API communication
   - Handles all calendar configuration operations

## Installation & Setup

### 1. Database Migration

Run the migration script to create the CalendarConfig table:

```sql
-- Execute the migration script
source server/sql-scripts/calendar-config-migration.sql;
```

### 2. Component Integration

Replace existing DatePickerComponent usage with SmartDatePickerComponent:

```javascript
// Before
import { DatePickerComponent } from '@/shared/components';

// After
import { SmartDatePickerComponent } from '@/shared/components';

// Usage remains the same
<SmartDatePickerComponent
    id="startDate"
    name="startDate"
    value={startDate}
    nepaliValue={startDateNepali}
    onChange={handleDateChange}
    placeholder="Select date"
/>
```

### 3. Settings Integration

The calendar configuration is automatically available in the Settings dashboard at `/settings/calendar-config`.

## Usage Examples

### Basic Usage

```javascript
import { SmartDatePickerComponent } from '@/shared/components';

function MyComponent() {
    const [date, setDate] = useState('');
    const [nepaliDate, setNepaliDate] = useState('');

    const handleDateChange = (engDate, nepaliDate) => {
        setDate(engDate);
        setNepaliDate(nepaliDate);
    };

    return (
        <SmartDatePickerComponent
            id="myDate"
            name="myDate"
            value={date}
            nepaliValue={nepaliDate}
            onChange={handleDateChange}
            placeholder="Select date"
        />
    );
}
```

### Configuration Management

```javascript
import { CalendarConfigService } from '@/services';

// Get current configuration
const config = await CalendarConfigService.getConfigAsync();

// Update configuration
await CalendarConfigService.updateConfigAsync({
    calendarType: 'BS',
    isActive: true
});
```

## API Endpoints

### GET /api/calendar-config
Retrieves the current calendar configuration for the tenant.

**Response:**
```json
{
    "id": 1,
    "tenantId": "default",
    "calendarType": "BOTH",
    "isActive": true,
    "createdBy": 1,
    "createdOn": "2024-01-01T00:00:00.000Z",
    "updatedBy": 1,
    "updatedOn": "2024-01-01T00:00:00.000Z"
}
```

### POST /api/calendar-config
Creates a new calendar configuration.

**Request Body:**
```json
{
    "calendarType": "BOTH",
    "isActive": true
}
```

### PUT /api/calendar-config
Updates the existing calendar configuration.

**Request Body:**
```json
{
    "calendarType": "BS",
    "isActive": true
}
```

### DELETE /api/calendar-config?id={id}
Deletes a calendar configuration.

## Calendar Type Behavior

### AD (English Calendar)
- Shows standard English date picker
- Displays dates in YYYY-MM-DD format
- No Nepali date conversion
- Suitable for international environments

### BS (Nepali Calendar)
- Shows custom Nepali date picker
- Displays dates in Nepali script
- Converts English dates to Nepali format
- Shows Nepali months and years

### BOTH (Dual Calendar)
- Shows English dates as primary
- Shows Nepali dates as secondary (small text below)
- Maintains both English and Nepali values
- Perfect for bilingual environments

## Technical Details

### Date Conversion

The system uses the `nepaliDateUtils.js` utility for date conversion:

```javascript
import { convertToBS, npNum, nepMonths } from './nepaliDateUtils';

// Convert English date to Nepali
const nepaliDate = convertToBS(2024, 1, 15);
// Returns: { bsYear: 2080, bsMonth: 10, bsDay: 2 }

// Convert to Nepali script
const nepaliScript = npNum(nepaliDate.bsDay); // "२"
```

### Performance Considerations

1. **Lazy Loading**: Calendar components load configuration on demand
2. **Caching**: Configuration is cached to reduce API calls
3. **Fallback**: Defaults to 'BOTH' if configuration fails to load
4. **Monitoring**: Continuous monitoring ensures calendar rendering works reliably

### Browser Compatibility

- Modern browsers with ES6+ support
- Flowbite datepicker library compatibility
- Responsive design for mobile devices

## Troubleshooting

### Common Issues

1. **Calendar not showing Nepali dates**
   - Check if configuration is set to 'BOTH' or 'BS'
   - Verify nepaliDateUtils.js is properly imported
   - Check browser console for errors

2. **Configuration not saving**
   - Verify API endpoint is accessible
   - Check database permissions
   - Ensure tenant ID is properly set

3. **Date conversion errors**
   - Verify date format is YYYY-MM-DD
   - Check if date is within supported range (1944-2090)
   - Ensure nepaliDateUtils.js is working correctly

### Debug Mode

Enable debug logging by adding console logs:

```javascript
// In SmartDatePickerComponent
console.log('Calendar type:', calendarType);
console.log('Configuration:', config);
```

## Future Enhancements

1. **Additional Calendar Types**: Support for other regional calendars
2. **Custom Date Formats**: User-defined date display formats
3. **Holiday Integration**: Calendar-specific holiday management
4. **Export/Import**: Configuration backup and restore
5. **Multi-language Support**: Additional language options

## Contributing

When contributing to the calendar configuration system:

1. Follow the existing code structure
2. Add proper error handling
3. Include unit tests for new features
4. Update documentation for any changes
5. Test with all three calendar types

## License

This calendar configuration system is part of the school management system and follows the same licensing terms. 