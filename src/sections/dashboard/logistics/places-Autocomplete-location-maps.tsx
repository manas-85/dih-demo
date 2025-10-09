import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import usePlacesAutocomplete, { getGeocode, getLatLng } from 'use-places-autocomplete';
import { Combobox, ComboboxInput, ComboboxPopover, ComboboxList, ComboboxOption } from '@reach/combobox';
import '@reach/combobox/styles.css';
import styled from 'styled-components';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilter, faChevronLeft, faTimes } from '@fortawesome/pro-solid-svg-icons';

import LocationFilter from './map-location-filter';
import { LocationData } from './locations-googleMap';
import { IconButton, useTheme } from '@mui/material';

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

  &:focus {
    border-color: #1a73e8;
    box-shadow: 0 0 0 2px rgba(26, 115, 232, 0.2);
    outline: none;
  }

  &::placeholder {
    color: #5f6368;
  }
`;

const FilterButton = styled.button`
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f8f9fa;
  border: 1px solid #dadce0;
  color: #5f6368;
  padding: 8px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 40px;
  height: 40px;

  &:hover {
    background-color: #e8f0fe;
    border-color: #1a73e8;
    color: #1a73e8;
  }
`;

const FilterDrawer = styled.div<{ show: boolean }>`
  position: absolute;
  top: 0;
  right: 0;
  height: calc(100vh - 207px);
  width: 330px;
  background-color: white;
  border-left: 1px solid #ccc;
  z-index: 3;
  display: ${({ show }) => (show ? 'block' : 'none')};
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

const ClearSearchInput = styled.div<{ show: boolean }>`
  position: absolute;
  right: 0.5rem;
  cursor: pointer;
  visibility: ${({ show }) => (show ? 'visible' : 'hidden')};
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
}) => {
  const {
    ready,
    value,
    setValue,
    suggestions: { status, data },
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

  const handleSelect = async (address: string) => {
    const customLocation = locationData.find(loc => loc.id === address);
    if (customLocation) {
      setValue(address, false); // Update value before clearing suggestions
      setSelected(customLocation);
      clearSuggestions();
      return;
    }
    setValue(address, false); // Update value before clearing suggestions

    const results = await getGeocode({ address });
    console.log('reslt', results);
    const { lat, lng } = await getLatLng(results[0]);
    setSelected({ latitude: lat, longitude: lng });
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
    .filter(({ description }) => description.toLowerCase().startsWith(value.toLowerCase()))
    .map(({ place_id, description }) => ({
      id: place_id,
      description,
      type: 'city',
    }));

  const combinedSuggestions = [...filteredLocationIdSuggestions, ...filteredCitySuggestions];

  return (
    <>
      <Combobox onSelect={handleSelect} style={{ flex: 1 }}>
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
                          <StyledComboboxOption key={suggestion.id} value={suggestion.description}>
                            <SuggestionIcon>
                              <svg width='16' height='16' viewBox='0 0 24 24' fill='currentColor'>
                                <path d='M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z' />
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
                          <StyledComboboxOption key={suggestion.id} value={suggestion.description}>
                            <SuggestionIcon>
                              <svg width='16' height='16' viewBox='0 0 24 24' fill='currentColor'>
                                <path d='M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z' />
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
                  </>
                ) : null}
              </ComboboxList>
            </ComboboxPopover>
          )}
          {/* <FilterButton onClick={() => setShowFilter(!showFilter)}>
            <FontAwesomeIcon icon={faFilter} />
          </FilterButton> */}
          <IconButton sx={{position: 'absolute', right: '5px', fontSize: '16px'}} color='primary' onClick={() => setShowFilter(!showFilter)}>
            <FontAwesomeIcon icon={faFilter} />
          </IconButton>
          <FilterDrawer show={showFilter}>
            <FilterSearchBar>
              <BackArrow onClick={() => setShowFilter(false)}>
                <FontAwesomeIcon icon={faChevronLeft} />
              </BackArrow>
              <StyledInput type='text' placeholder='Search within filters' value={filterSearch} onChange={e => setFilterSearch(e.target.value)} />
              <ClearSearchInput show={filterSearch.length >= 3} onClick={() => setFilterSearch('')}>
                <FontAwesomeIcon icon={faTimes} />
              </ClearSearchInput>
            </FilterSearchBar>

            <FilterTitleBar>
              <h4 style={{ marginBottom: '0' }}>Filters</h4>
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
