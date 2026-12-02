// Keep browser and assistive-navigation shortcuts separate from image controls.
// Shift remains available for a literal plus key and deliberate view gestures.
export const hasNavigationModifier = event => !!(event.ctrlKey || event.metaKey || event.altKey);
