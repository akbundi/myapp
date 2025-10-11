import { Platform } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

// For web, we'll export a mock component since maps don't work well on web
// The app is primarily designed for mobile use
const WebMap = () => null;
const WebMarker = () => null;

export const PlatformMapView = Platform.OS === 'web' ? WebMap : MapView;
export const PlatformMarker = Platform.OS === 'web' ? WebMarker : Marker;
