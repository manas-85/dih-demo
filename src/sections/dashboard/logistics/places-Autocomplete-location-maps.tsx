import React, {FC, useCallback, useEffect, useRef, useState} from 'react';
import usePlacesAutocomplete, {getGeocode, getLatLng} from 'use-places-autocomplete';
import {Combobox, ComboboxInput, ComboboxPopover, ComboboxList, ComboboxOption} from '@reach/combobox';
import '@reach/combobox/styles.css';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faFilter, faChevronLeft, faTimes} from '@fortawesome/pro-solid-svg-icons';

import LocationFilter from './map-location-filter';
import {LocationData} from './locations-googleMap';
import {useTheme} from '@mui/material';
// GPS API imports for custom location search functionality
import {GPSCoordinatesRequestDTO, GPSCoordinatesResponseDTO} from '@/types/global-positioning-system';
import {GPSRequestInterface} from '@/app/api/global-positioning-system';
import {HttpStatusCode} from 'axios';
import {useUI} from '@/hooks/use-ui';
import {IconButton} from '@mui/material';

interface PlacesAutocompleteProps {
    setSelected: (location: any) => void;
    locationData: LocationData[];
    locationsChecked: boolean;
    setLocationsChecked: (checked: boolean) => void;
    selectedRegions: string[];
    setSelectedRegions: (regions: string[]) => void;
    selectedStates: string[];
    setSelectedStates: (states: string[]) => void;
    selectedLocationType: string[];
    setSelectedLocationType: (locationType: string[]) => void;
    lastSelectedFilter: string | null;
    setLastSelectedFilter: (selectedFilter: string) => void;
    // New props for custom location search functionality
    mapRef?: React.RefObject<google.maps.Map>; // Reference to the Google Maps instance for pan/zoom operations
    currentZoom?: number; // Current zoom level of the map for API requests
}

const StyledComboboxInputWrapper = styled.div`
    width: 100%;
    position: relative;
    display: flex;
    align-items: center;
`;

const StyledComboboxInput = styled(ComboboxInput)`
    width: 100%;
    padding: 12px 38px 12px 16px; /* Right padding for filter button */
    font-size: 16px;
    border: 1px solid #dadce0;
    border-radius: 8px;
    background-color: #fff;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    transition: all 0.2s ease;
    font-family: 'Inter', sans-serif;

    &:focus {
        border-color: #1a73e8;
        box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.2);
        outline: none;
    }

    &::placeholder {
        color: #5f6368;
    }
`;

const FilterButton = styled.button<{ themeMode: 'light' | 'dark' }>`
    position: absolute;
    right: 8px;
    top: 50%;
    transform: translateY(-50%);
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: ${({themeMode}) => (themeMode === 'dark' ? '#1e1e1e' : '#f8f9fa')};
    border: 1px solid ${({themeMode}) => (themeMode === 'dark' ? '#454545' : '#dadce0')};
    color: ${({themeMode}) => (themeMode === 'dark' ? '#e0e0e0' : '#5f6368')};
    padding: 8px;
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.2s ease;
    width: 40px;
    height: 40px;

    &:hover {
        background-color: ${({themeMode}) => (themeMode === 'dark' ? '#2a2a2a' : '#e8f0fe')};
        border-color: #1a73e8;
        color: #1a73e8;
    }
`;

const FilterDrawer = styled.div.withConfig({
    shouldForwardProp: (prop) => prop !== 'show',
})<{ show: boolean }>`
    position: absolute;
    top: 0;
    right: 0;
    height: calc(100vh - 207px);
    width: 330px;
    background-color: white;
    border-left: 1px solid #ccc;
    z-index: 3;
    display: ${({show}) => (show ? 'block' : 'none')};
    transition: transform 0.3s ease;
    box-shadow: -2px 0 5px rgba(0, 0, 0, 0.1);
    padding: 1rem;
    overflow-y: auto;
    left: 0;
    border-radius: 0.5rem;
`;

const FilterSearchBar = styled.div`
    display: flex;
    align-items: center;
    position: relative;
    width: 90%;
`;
const StyledInput = styled.input`
    width: 100%;
    padding: 0.5rem;
    padding-right: 2rem; // add padding to the right to make space for the icon
    border: 1px solid #ccc;
    border-radius: 4px;
    outline: none;
    transition: border-color 0.3s;

    &:focus {
        border-color: #888;
    }
`;

const ClearSearchInput = styled.div.withConfig({
    shouldForwardProp: (prop) => prop !== 'show',
})<{ show: boolean }>`
    position: absolute;
    right: 0.5rem;
    cursor: pointer;
    visibility: ${({show}) => (show ? 'visible' : 'hidden')};
`;
const FilterTitleBar = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
`;

const FilterCheckList = styled.div`
    max-height: calc(100vh - 177px);
    overflow-y: auto;
`;

const BackArrow = styled.a`
    margin-right: 1rem;
    cursor: pointer;
`;
// const StyledComboboxList = styled(ComboboxList)`
//   color: ${({ theme }) =>
//     theme.palette.mode === 'dark' ? theme.palette.neutral[900] : theme.palette.common.black};
// `;

const OptionHeader = styled.li`
    font-weight: bold;
    margin-top: 6px;
    padding: 7px;
`;

const Separator = styled.div`
    border-bottom: 1px solid #ccc;
    margin: 4px 0;
`;

const StyledComboboxOption = styled(ComboboxOption)`
    padding: 12px 16px;
    border-bottom: 1px solid #f1f3f4;
    cursor: pointer;
    transition: background-color 0.1s ease;
    display: flex;
    align-items: center;
    gap: 12px;

    &:hover {
        background-color: #f8f9fa;
    }

    &[aria-selected='true'] {
        background-color: #e8f0fe;
    }

    &:last-child {
        border-bottom: none;
    }
`;

const SuggestionIcon = styled.div`
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #5f6368;
    flex-shrink: 0;
`;

const SuggestionContent = styled.div`
    flex: 1;
    min-width: 0;
`;

const SuggestionTitle = styled.div`
    font-size: 14px;
    color: #202124;
    font-weight: 400;
    line-height: 1.4;
    margin-bottom: 2px;
`;

const SuggestionSubtitle = styled.div`
    font-size: 12px;
    color: #5f6368;
    line-height: 1.3;
`;

const SectionHeader = styled.div`
    padding: 8px 16px;
    background-color: #f8f9fa;
    border-bottom: 1px solid #e8eaed;
    font-size: 12px;
    font-weight: 500;
    color: #5f6368;
    text-transform: uppercase;
    letter-spacing: 0.5px;
`;

// Global search - no geographic restrictions

export const PlacesAutocomplete: FC<PlacesAutocompleteProps> = ({
                                                                    setSelected,
                                                                    locationData,
                                                                    locationsChecked,
                                                                    setLocationsChecked,
                                                                    selectedRegions,
                                                                    setSelectedRegions,
                                                                    selectedStates,
                                                                    setSelectedStates,
                                                                    selectedLocationType,
                                                                    setSelectedLocationType,
                                                                    lastSelectedFilter,
                                                                    setLastSelectedFilter,
                                                                    mapRef,
                                                                    currentZoom = 4,
                                                                }) => {
    const {
        ready,
        value,
        setValue,
        suggestions: {status, data},
        clearSuggestions,
    } = usePlacesAutocomplete({
        requestOptions: {
            // Global search - no country restrictions
            types: ['locality', 'administrative_area_level_1', 'country'], // Search for cities, states/provinces, and countries worldwide
        },
    });
    const theme = useTheme();
    const [filter, setFilter] = useState('all');
    const [showFilter, setShowFilter] = useState(false);
    const [filterSearch, setFilterSearch] = useState('');
    const [uniqueRegions, setUniqueRegions] = useState<string[]>([]);
    const [uniqueStates, setUniqueStates] = useState<string[]>([]);
    const [uniqueLocationType, setUniqueLocationType] = useState<string[]>([]);
    // State for custom location search functionality
    const [customLocations, setCustomLocations] = useState<LocationData[]>([]);
    const [isLoadingCustomLocations, setIsLoadingCustomLocations] = useState<boolean>(false);
    const {showSnackbar} = useUI();

    useEffect(() => {
        // Filter unique regions based on search input
        console.log('filterSearch', filterSearch);
        const filteredRegions = Array.from(new Set(locationData.map(location => location.region)))
            .filter(region => region && region.toLowerCase().includes(filterSearch.toLowerCase()))
            .filter((region): region is string => !!region); // Filter out undefined

        setUniqueRegions(filteredRegions);

        // Filter unique states based on search input
        const filteredStates = Array.from(new Set(locationData.map(location => location.state)))
            .filter(state => state && state.toLowerCase().includes(filterSearch.toLowerCase()))
            .filter((state): state is string => !!state); // Filter out undefined

        setUniqueStates(filteredStates);

        // Filter unique Location Type based on search input
        const filteredLocationType = Array.from(new Set(locationData.map(location => location.locationType)))
            .filter(locationType => locationType && locationType.toLowerCase().includes(filterSearch.toLowerCase()))
            .filter((locationType): locationType is string => !!locationType); // Filter out undefined

        setUniqueLocationType(filteredLocationType);
    }, [filterSearch, locationData]);

    /**
     * Maps API location data to existing LocationData interface
     * This function standardizes the GPS API response format to match our internal LocationData structure
     * @param apiLocation - Location from GPS API response
     * @returns LocationData object with standardized properties
     */
    const mapApiLocationToLocationData = (apiLocation: any): LocationData => {
        return {
            // Use code as primary ID, fallback to id, or generate unique ID
            id: apiLocation.code || apiLocation.id || `api-${Math.random().toString(36).substr(2, 9)}`,
            latitude: apiLocation.latitude || 0,
            longitude: apiLocation.longitude || 0,
            locationType: apiLocation.type || 'Unknown',
            siteStatus: apiLocation.status || 'Unknown',
            city: apiLocation.name || 'Unknown', // GPS API uses 'name' field for city/location name
            state: apiLocation.state || 'Unknown',
            region: apiLocation.region || 'Unknown',
        };
    };

    /**
     * Fetches custom locations from GPS API based on search query
     * This function performs a search against our internal GPS API to find locations
     * that match the user's search term within the current map viewport
     *
     * @param bounds - Current map bounds (Google Maps LatLngBounds object)
     * @param incomingSouthernWestBounds - Southwest corner of the current viewport
     * @param incomingNorthEasterBounds - Northeast corner of the current viewport
     * @param searchQuery - Search term entered by the user
     */
    const fetchCustomLocations = async (
        bounds: google.maps.LatLngBounds,
        incomingSouthernWestBounds: google.maps.LatLng,
        incomingNorthEasterBounds: google.maps.LatLng,
        searchQuery: string,
    ) => {
        // Prevent multiple simultaneous API calls to avoid race conditions
        if (isLoadingCustomLocations) {
            console.log('⏳ Custom locations API call already in progress, skipping...');
            return;
        }

        // Only search if user has entered at least 2 characters
        if (!searchQuery || searchQuery.length < 2) {
            setCustomLocations([]);
            return;
        }

        try {
            setIsLoadingCustomLocations(true);

            // Build request parameters for GPS API
            const requestParams = new GPSCoordinatesRequestDTO();
            requestParams.bounds = {
                northEast: {latitude: incomingNorthEasterBounds.lat(), longitude: incomingNorthEasterBounds.lng()},
                southWest: {
                    longitude: incomingSouthernWestBounds.lng(),
                    latitude: incomingSouthernWestBounds.lat(),
                },
            };
            requestParams.zoomLevel = currentZoom.toString();
            requestParams.limit = 50; // Limit search results to 50 for performance
            requestParams.searchTerm = searchQuery; // The search term from user input

            console.log('🔄 Fetching custom locations for search...', {
                searchQuery,
                bounds: bounds.toString(),
                zoomLevel: currentZoom,
            });

            // Call GPS API to fetch locations matching the search term
            const responseCoordinatesData = (await GPSRequestInterface.FetchCoordinatesForViewport(requestParams)) as GPSCoordinatesResponseDTO;
            console.log('✅ Custom locations fetched successfully:', responseCoordinatesData);
            const actualCoordinates = responseCoordinatesData.locations;
            console.log('✅ Actual custom coordinates fetched successfully:', actualCoordinates);

            // Map API locations to our internal LocationData interface and update state
            if (actualCoordinates && Array.isArray(actualCoordinates)) {
                const mappedLocations = actualCoordinates.map(mapApiLocationToLocationData);
                setCustomLocations(mappedLocations);
                console.log('✅ Mapped custom locations:', mappedLocations);
            } else {
                setCustomLocations([]);
                console.log('⚠️ No custom locations found in API response');
            }
        } catch (error: any) {
            console.error('❌ Error fetching custom locations:', error);
            setCustomLocations([]);

            // Handle different types of API errors
            const statusCode = error?.status;
            let errorData = error?.error || error?.message;

            if (error.status == HttpStatusCode.BadRequest) {
                console.log(error);
                let errorMessage = 'Bad Request - Invalid data provided';

                // Extract meaningful error message from API response
                if (errorData?.errors && Array.isArray(errorData.errors)) {
                    errorMessage = errorData.errors.join(', ');
                } else if (errorData?.message) {
                    errorMessage = errorData.message;
                } else if (typeof errorData === 'string') {
                    errorMessage = errorData;
                } else if (typeof errorData?.error === 'string') {
                    errorMessage = errorData.error;
                }

                showSnackbar('error', errorMessage);
            } else {
                const errorMessage = errorData?.message || error?.message || 'Unknown error occurred';
                showSnackbar('warning', error?.error);
            }
        } finally {
            setIsLoadingCustomLocations(false);
        }
    };

    /**
     * Debounced effect to trigger custom location search
     * This effect monitors the search input value and triggers a custom location search
     * with a 500ms delay to prevent excessive API calls while the user is typing
     */
    useEffect(() => {
        // Early return if map reference is not available or search term is too short
        if (!mapRef?.current || !value || value.length < 2) {
            setCustomLocations([]);
            return;
        }

        // Get current map bounds for the search
        const bounds = mapRef.current.getBounds();
        if (!bounds) return;

        const ne = bounds.getNorthEast(); // Northeast corner of viewport
        const sw = bounds.getSouthWest(); // Southwest corner of viewport

        // Set up debounced search with 500ms delay
        const timeoutId = setTimeout(() => {
            fetchCustomLocations(bounds, sw, ne, value);
        }, 500); // 500ms debounce to prevent excessive API calls

        // Cleanup timeout on unmount or dependency change
        return () => clearTimeout(timeoutId);
    }, [value, mapRef, currentZoom]);

    /**
     * Handles selection of a suggestion from the dropdown
     * This function determines the type of selection (custom location, regular location, or Google Places)
     * and performs the appropriate action including map navigation
     *
     * @param address - The selected suggestion value (could be location ID, place description, etc.)
     */
    const handleSelect = async (address: string) => {
        // Priority 1: Check if it's a custom location from GPS API
        const customLocation = customLocations.find(loc => loc.id === address);
        if (customLocation) {
            setValue(address, false);
            setSelected(customLocation);
            clearSuggestions();

            // Pan and zoom to custom location for better user experience
            if (mapRef?.current) {
                mapRef.current.panTo({lat: customLocation.latitude, lng: customLocation.longitude});
                mapRef.current.setZoom(20); // Set zoom level to 20 for custom locations
            }
            return;
        }

        // Priority 2: Check if it's a regular location ID from existing location data
        const regularLocation = locationData.find(loc => loc.id === address);
        if (regularLocation) {
            setValue(address, false);
            setSelected(regularLocation);
            clearSuggestions();
            return;
        }

        // Priority 3: Handle Google Places results (geocoding)
        setValue(address, false);
        const results = await getGeocode({address});
        console.log('reslt', results);
        const {lat, lng} = await getLatLng(results[0]);
        setSelected({latitude: lat, longitude: lng});
        clearSuggestions();
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter') {
            handleSelect(value);
        }
    };

    const filteredLocationIdSuggestions = locationData
        .filter(loc => loc.id.toLowerCase().startsWith(value.toLowerCase()))
        .map(loc => ({
            description: `${loc.id}`,
            id: loc.id,
            type: 'location_id',
        }));

    const filteredCitySuggestions = data
        .filter(({description}) => description.toLowerCase().includes(value.toLowerCase()))
        .map(({place_id, description}) => ({
            id: place_id,
            description,
            type: 'city',
        }));

    // Filter and format custom locations for display in suggestions
    const filteredCustomLocationSuggestions = customLocations
        .filter(loc =>
            // Search by location ID, city name, or location name
            (loc.id && loc.id.toLowerCase().includes(value.toLowerCase())) ||
            (loc.city && loc.city.toLowerCase().includes(value.toLowerCase())) ||
            (loc.code && loc.code.toLowerCase().includes(value.toLowerCase()))
        )
        .map(loc => ({
            id: loc.id,
            description: `${loc.city || loc.code || loc.id}${loc.state ? `, ${loc.state}` : ''}`,
            type: 'custom_location',
        }));

    // Combine all suggestion types into a single array for display
    const combinedSuggestions = [...filteredLocationIdSuggestions, ...filteredCitySuggestions, ...filteredCustomLocationSuggestions];

    return (
        <>
            <Combobox onSelect={handleSelect} style={{flex: 1}}>
                <StyledComboboxInputWrapper>
                    <StyledComboboxInput
                        value={value}
                        onChange={e => setValue(e.target.value)}
                        disabled={!ready}
                        placeholder='Search by Location ID or City (Worldwide)'
                        onKeyDown={handleKeyDown}
                    />
                    {status === 'OK' && (
                        <ComboboxPopover portal={false}>
                            <ComboboxList
                                style={{
                                    position: 'absolute',
                                    top: '100%',
                                    left: 0,
                                    right: 0,
                                    width: '100%',
                                    background: 'white',
                                    border: '1px solid #dadce0',
                                    borderRadius: '8px',
                                    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
                                    maxHeight: '300px',
                                    overflowY: 'auto',
                                    marginTop: '4px',
                                    zIndex: 1000,
                                    padding: 0,
                                }}
                            >
                                {combinedSuggestions.length > 0 ? (
                                    <>
                                        {filteredLocationIdSuggestions.length > 0 && (
                                            <>
                                                <SectionHeader>Location IDs</SectionHeader>
                                                {filteredLocationIdSuggestions.map(suggestion => (
                                                    <StyledComboboxOption key={suggestion.id}
                                                                          value={suggestion.description}>
                                                        <SuggestionIcon>
                                                            <svg width='16' height='16' viewBox='0 0 24 24'
                                                                 fill='currentColor'>
                                                                <path
                                                                    d='M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z'/>
                                                            </svg>
                                                        </SuggestionIcon>
                                                        <SuggestionContent>
                                                            <SuggestionTitle>{suggestion.description}</SuggestionTitle>
                                                            <SuggestionSubtitle>Location ID</SuggestionSubtitle>
                                                        </SuggestionContent>
                                                    </StyledComboboxOption>
                                                ))}
                                            </>
                                        )}
                                        {filteredCitySuggestions.length > 0 && (
                                            <>
                                                <SectionHeader>Places</SectionHeader>
                                                {filteredCitySuggestions.map(suggestion => (
                                                    <StyledComboboxOption key={suggestion.id}
                                                                          value={suggestion.description}>
                                                        <SuggestionIcon>
                                                            <svg width='16' height='16' viewBox='0 0 24 24'
                                                                 fill='currentColor'>
                                                                <path
                                                                    d='M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'/>
                                                            </svg>
                                                        </SuggestionIcon>
                                                        <SuggestionContent>
                                                            <SuggestionTitle>{suggestion.description}</SuggestionTitle>
                                                            <SuggestionSubtitle>Place</SuggestionSubtitle>
                                                        </SuggestionContent>
                                                    </StyledComboboxOption>
                                                ))}
                                            </>
                                        )}
                                        {/* Custom Locations Section - Results from GPS API */}
                                        {filteredCustomLocationSuggestions.length > 0 && (
                                            <>
                                                {/* {JSON.stringify(filteredCustomLocationSuggestions)} */}
                                                <SectionHeader>Custom Locations</SectionHeader>
                                                {filteredCustomLocationSuggestions.map(suggestion => (
                                                    <StyledComboboxOption key={suggestion.id} value={suggestion.id}>
                                                        <SuggestionIcon>
                                                            {/* Location pin icon for custom locations */}
                                                            <svg width='16' height='16' viewBox='0 0 24 24'
                                                                 fill='currentColor'>
                                                                <path
                                                                    d='M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z'/>
                                                            </svg>
                                                        </SuggestionIcon>
                                                        <SuggestionContent>
                                                            <SuggestionTitle>{suggestion.id}</SuggestionTitle>
                                                            <SuggestionSubtitle>Custom Location</SuggestionSubtitle>
                                                        </SuggestionContent>
                                                    </StyledComboboxOption>
                                                ))}
                                            </>
                                        )}
                                    </>
                                ) : null}
                            </ComboboxList>
                        </ComboboxPopover>
                    )}
                    {/* <FilterButton onClick={() => setShowFilter(!showFilter)}>
                        <FontAwesomeIcon icon={faFilter}/>
                    </FilterButton> */}
                    <IconButton color='primary' sx={{fontSize: '16px', position: 'absolute', right: '5px'}} onClick={() => setShowFilter(!showFilter)}>
                        <FontAwesomeIcon icon={faFilter}/>
                    </IconButton>
                    <FilterDrawer show={showFilter}>
                        <FilterSearchBar>
                            <BackArrow onClick={() => setShowFilter(false)}>
                                <FontAwesomeIcon icon={faChevronLeft}/>
                            </BackArrow>
                            <StyledInput type='text' placeholder='Search within filters' value={filterSearch}
                                         onChange={e => setFilterSearch(e.target.value)}/>
                            <ClearSearchInput show={filterSearch.length >= 3} onClick={() => setFilterSearch('')}>
                                <FontAwesomeIcon icon={faTimes}/>
                            </ClearSearchInput>
                        </FilterSearchBar>

                        <FilterTitleBar>
                            <h4 style={{marginBottom: '0'}}>Filters</h4>
                        </FilterTitleBar>
                        <FilterCheckList>
                            <LocationFilter
                                locationData={locationData}
                                locationsChecked={locationsChecked}
                                setLocationsChecked={setLocationsChecked}
                                selectedRegions={selectedRegions}
                                setSelectedRegions={setSelectedRegions}
                                selectedStates={selectedStates}
                                setSelectedStates={setSelectedStates}
                                selectedLocationType={selectedLocationType}
                                setSelectedLocationType={setSelectedLocationType}
                                lastSelectedFilter={lastSelectedFilter}
                                setLastSelectedFilter={setLastSelectedFilter}
                                uniqueRegions={uniqueRegions}
                                uniqueStates={uniqueStates}
                                uniqueLocationType={uniqueLocationType}
                                filterSearch={filterSearch}
                            />
                        </FilterCheckList>
                    </FilterDrawer>
                </StyledComboboxInputWrapper>
            </Combobox>
        </>
    );
};
