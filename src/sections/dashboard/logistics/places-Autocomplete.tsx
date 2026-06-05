import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import usePlacesAutocomplete, { getGeocode, getLatLng } from 'use-places-autocomplete';
import {
  Combobox,
  ComboboxInput,
  ComboboxPopover,
  ComboboxList,
  ComboboxOption,
} from '@reach/combobox';
import '@reach/combobox/styles.css';
import styled from 'styled-components';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFilter, faChevronLeft, faTimes } from '@fortawesome/pro-solid-svg-icons';

import LocationFilter from './map-location-filter';
import { LocationData } from './locations-googleMap';
import { useTheme } from '@mui/material';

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
  width: calc(100% - 2.5rem); /* Adjusted to accommodate the icon */
  position: relative;
  display: flex;
  align-items: center;
`;

const StyledComboboxInput = styled(ComboboxInput)`
  // width: calc(100% - 1rem);
  width: 100%;
  padding: 0.85rem;
  font-size: medium;
  &:focus {
    border-color: #888;
  }
`;

const FilterButton = styled.button`
  position: absolute;
  right: 0.75rem;
  align-items: center;
  justify-content: center;
  background-color: #007bff;
  border: none;
  color: white;
  padding: 0.5rem;
  border-radius: 0 4px 4px 0;
  cursor: pointer;
  transition: background-color 0.3s;
  &:hover {
    background-color: #0056b3;
  }
`;

const FilterDrawer = styled.div<{ show: boolean }>`
  position: absolute;
  top: 0;
  right: 0;
  height: calc(100dvh - 207px);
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
  max-height: calc(100dvh - 177px);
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
  padding: 12px;
`;

// Define the bounding box for the USA
const usaBounds = {
  north: 49.384358,
  south: 24.396308,
  east: -66.93457,
  west: -125.00165,
};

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
      // Restrict the search to the United States
      componentRestrictions: { country: 'us' },
      types: ['(cities)'], // Restrict to citiess
      locationRestriction: usaBounds,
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
    const filteredRegions = Array.from(new Set(locationData.map((location) => location.region)))
      .filter((region) => region && region.toLowerCase().includes(filterSearch.toLowerCase()))
      .filter((region): region is string => !!region); // Filter out undefined

    setUniqueRegions(filteredRegions);

    // Filter unique states based on search input
    const filteredStates = Array.from(new Set(locationData.map((location) => location.state)))
      .filter((state) => state && state.toLowerCase().includes(filterSearch.toLowerCase()))
      .filter((state): state is string => !!state); // Filter out undefined

    setUniqueStates(filteredStates);

    // Filter unique Location Type based on search input
    const filteredLocationType = Array.from(
      new Set(locationData.map((location) => location.locationType))
    )
      .filter(
        (locationType) =>
          locationType && locationType.toLowerCase().includes(filterSearch.toLowerCase())
      )
      .filter((locationType): locationType is string => !!locationType); // Filter out undefined

    setUniqueLocationType(filteredLocationType);
  }, [filterSearch, locationData]);

  const handleSelect = async (address: string) => {
    const customLocation = locationData.find((loc) => loc.id === address);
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
    .filter((loc) => loc.id.toLowerCase().startsWith(value.toLowerCase()))
    .map((loc) => ({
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

  const combinedSuggestions = [...filteredLocationIdSuggestions, ...filteredCitySuggestions].filter(
    (suggestion) =>
      (suggestion.type === 'city' && suggestion.description.includes('USA')) ||
      suggestion.type === 'location_id'
  );

  return (
    <>
      <Combobox
        onSelect={handleSelect}
        style={{ flex: 1 }}
      >
        <StyledComboboxInputWrapper>
          <StyledComboboxInput
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={!ready}
            placeholder="Search by Location ID or City"
            onKeyDown={handleKeyDown}
          />
          {status === 'OK' && (
            <ComboboxPopover>
              {/*<StyledComboboxList theme={theme}>*/}
              {/*  {combinedSuggestions.slice(0, 5).map(({ id, description, type }, index) => (*/}
              {/*    <React.Fragment key={id}>*/}
              {/*      {index === 0 || combinedSuggestions[index - 1].type !== type ? (*/}
              {/*        <>*/}
              {/*          <OptionHeader*/}
              {/*            role="option"*/}
              {/*            aria-selected="false"*/}
              {/*          >*/}
              {/*            {type === 'location_id' ? 'Location ID' : 'City'}*/}
              {/*          </OptionHeader>*/}
              {/*          <Separator />*/}
              {/*        </>*/}
              {/*      ) : null}*/}
              {/*      <StyledComboboxOption*/}
              {/*        key={id}*/}
              {/*        value={description}*/}
              {/*      />*/}
              {/*    </React.Fragment>*/}
              {/*  ))}*/}
              {/*</StyledComboboxList>*/}
            </ComboboxPopover>
          )}
          <FilterButton onClick={() => setShowFilter(!showFilter)}>
            <FontAwesomeIcon icon={faFilter} />
          </FilterButton>
          <FilterDrawer show={showFilter}>
            <FilterSearchBar>
              <BackArrow onClick={() => setShowFilter(false)}>
                <FontAwesomeIcon icon={faChevronLeft} />
              </BackArrow>
              <StyledInput
                type="text"
                placeholder="Search within filters"
                value={filterSearch}
                onChange={(e) => setFilterSearch(e.target.value)}
              />
              <ClearSearchInput
                show={filterSearch.length >= 3}
                onClick={() => setFilterSearch('')}
              >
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
