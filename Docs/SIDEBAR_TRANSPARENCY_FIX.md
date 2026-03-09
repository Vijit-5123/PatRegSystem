# Sidebar Transparency Fix

## Issue
When the sidebar opened in overlay mode (mobile/tablet), it appeared transparent and the content behind was visible through it.

## Root Cause
1. Angular Material's default backdrop has low opacity
2. Sidebar background wasn't explicitly set to be fully opaque
3. No backdrop was configured for the sidenav container

## Solution Applied

### 1. Added Backdrop to Sidenav Container
**File**: `main-layout.component.html`

```html
<!-- Before -->
<mat-sidenav-container class="app-container">

<!-- After -->
<mat-sidenav-container class="app-container" [hasBackdrop]="isHandset()">
```

This enables a backdrop (dark overlay) only when in mobile mode, which:
- Dims the content behind the sidebar
- Provides visual separation
- Closes sidebar when clicked

### 2. Ensured Solid Sidebar Background
**File**: `main-layout.component.scss`

```scss
.app-sidenav {
  background: var(--mat-sys-surface) !important;  // ✓ Force solid background
  box-shadow: none;  // ✓ Remove default shadow
}
```

### 3. Styled Backdrop
**File**: `main-layout.component.scss`

```scss
::ng-deep .mat-drawer-backdrop.mat-drawer-shown {
  background-color: rgba(0, 0, 0, 0.6) !important;  // ✓ Darker backdrop
}
```

## Behavior

### Desktop Mode (>768px)
- No backdrop (sidebar is fixed)
- Sidebar always visible
- Content flows next to sidebar

### Mobile/Tablet Mode (≤768px)
- **Backdrop enabled**: Dark overlay appears behind sidebar
- **Sidebar fully opaque**: Solid white/surface color
- **Click backdrop**: Closes sidebar
- **Click nav link**: Closes sidebar automatically

## Visual Result

**Before**:
```
[Transparent Sidebar]
  Content visible through
```

**After**:
```
[Dark Backdrop] [Solid Sidebar]
  Content dimmed     Fully opaque
```

## Files Modified
1. `main-layout.component.html` - Added `[hasBackdrop]="isHandset()"`
2. `main-layout.component.scss` - Added `!important` to background and backdrop styling

## Result
The sidebar now appears as a solid panel with a dark backdrop when in overlay mode, providing proper visual separation from the content.
