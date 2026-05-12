import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import {
  Checkbox,
  FormControlLabel,
  FormGroup,
  Collapse,
  IconButton,
} from '@mui/material';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import { LocationData } from './locations-googleMap';

interface LocationFilterComponentProps {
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
  uniqueRegions: string[]; // Added prop for unique regions
  uniqueStates: string[]; // Added prop for unique states
  uniqueLocationType: string[]; // Added prop for unique states
  filterSearch: string;
}

const LocationFilterComponent: FC<LocationFilterComponentProps> = ({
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
  uniqueRegions,
  uniqueStates,
  uniqueLocationType,
  filterSearch,
}) => {
  const [locationOpen, setLocationOpen] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const [stateOpen, setStateOpen] = useState(false);
  const [locationTypeOpen, setLocationTypeOpen] = useState(false);

  const handleLocationsChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = event.target.checked;
    setLocationsChecked(isChecked);
    if (!isChecked) {
      setSelectedRegions([]);
      setSelectedStates([]);
      setLocationOpen(false);
    }
  };

  const handleLocationToggle = () => {
    setLocationOpen(!locationOpen);
  };

  const handleRegionToggle = () => {
    setRegionOpen(!regionOpen);
  };

  const handleStateToggle = () => {
    setStateOpen(!stateOpen);
  };

  const handleLocationTypeToggle = () => {
    setLocationTypeOpen(!locationTypeOpen);
  };

  const handleRegionChange = (region: string) => {
    const newCheckedRegions = selectedRegions.includes(region)
      ? selectedRegions.filter((r) => r !== region)
      : [...selectedRegions, region];

    setSelectedRegions(newCheckedRegions);
    setLastSelectedFilter('region');
  };

  const handleStatesChange = (states: string) => {
    const newCheckeStates = selectedStates.includes(states)
      ? selectedStates.filter((r) => r !== states)
      : [...selectedStates, states];

    setSelectedStates(newCheckeStates);
    setLastSelectedFilter('state');
  };

  const handleLocationTypeChange = (locationType: string) => {
    const newCheckeLocationType = selectedLocationType.includes(locationType)
      ? selectedLocationType.filter((r) => r !== locationType)
      : [...selectedLocationType, locationType];

    setSelectedLocationType(newCheckeLocationType);
    setLastSelectedFilter('locationType');
  };

  useEffect(() => {
    // Check if filterSearch is not empty
    if (filterSearch && (uniqueRegions.length > 0 || uniqueStates.length > 0 || uniqueLocationType.length > 0)) {
      setLocationOpen(true);
      setRegionOpen(true); // Open region collapse
      setStateOpen(true); // Open state collapse
      setLocationTypeOpen(true);// Open location type collapse
    }
    else{
      setLocationOpen(false);
      setRegionOpen(false); // Open region collapse
      setStateOpen(false); // Open state collapse
      setLocationTypeOpen(false);// Open location type collapse
    }
  }, [filterSearch, uniqueRegions, uniqueStates, uniqueLocationType]);

  const handleSelectAllRegions = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedRegions(uniqueRegions);
    } else {
      setSelectedRegions([]);
    }
  };

  const handleSelectAllStates = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedStates(uniqueStates);
    } else {
      setSelectedStates([]);
    }
  };

  const handleSelectAllLocationType = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      setSelectedLocationType(uniqueLocationType);
    } else {
      setSelectedLocationType([]);
    }
  };

  const isRegionChecked = (region: string) => selectedRegions.includes(region);
  const isStateChecked = (states: string) => selectedStates.includes(states);
  const isLocationTypeChecked = (locationType: string) => selectedLocationType.includes(locationType);

  return (
    <>
      <FormControlLabel
        control={
          <Checkbox
            checked={locationsChecked}
            onChange={handleLocationsChange}
          />
        }
        label="Locations"
      />
      {locationsChecked && (
        <IconButton onClick={handleLocationToggle}>
          {locationOpen ? <ExpandLess /> : <ExpandMore />}
        </IconButton>
      )}
      <Collapse in={locationOpen}>
        <FormControlLabel
          control={
            <Checkbox
              checked={selectedRegions.length === uniqueRegions.length}
              indeterminate={
                selectedRegions.length > 0 && selectedRegions.length < uniqueRegions.length
              }
              onChange={handleSelectAllRegions}
            />
          }
          label="Region"
        />
        <IconButton onClick={handleRegionToggle}>
          {regionOpen ? <ExpandLess /> : <ExpandMore />}
        </IconButton>
        <Collapse in={regionOpen}>
          {uniqueRegions.map((region) => (
            <FormControlLabel
              key={region}
              control={
                <Checkbox
                  checked={isRegionChecked(region)}
                  onChange={() => handleRegionChange(region)}
                />
              }
              label={region}
            />
          ))}
      
        </Collapse>
        <FormControlLabel
          control={
            <Checkbox
              checked={selectedStates.length === uniqueStates.length}
              indeterminate={
                selectedStates.length > 0 && selectedStates.length < uniqueStates.length
              }
              onChange={handleSelectAllStates}
            />
          }
          label="State"
        />
        <IconButton onClick={handleStateToggle}>
          {stateOpen ? <ExpandLess /> : <ExpandMore />}
        </IconButton>
        <Collapse in={stateOpen}>
          {uniqueStates.map((states) => (
            <FormControlLabel
              key={states}
              control={
                <Checkbox
                  checked={isStateChecked(states)}
                  onChange={() => handleStatesChange(states)}
                />
              }
              label={states}
            />
          ))}
        </Collapse>
        <FormControlLabel
          control={
            <Checkbox
              checked={selectedLocationType.length === uniqueLocationType.length}
              indeterminate={
                selectedLocationType.length > 0 && selectedLocationType.length < uniqueLocationType.length
              }
              onChange={handleSelectAllLocationType}
            />
          }
          label="Location Type"
        />
        <IconButton onClick={handleLocationTypeToggle}>
          {locationTypeOpen ? <ExpandLess /> : <ExpandMore />}
        </IconButton>
        <Collapse in={locationTypeOpen}>
          {uniqueLocationType.map((locationType) => (
            <FormControlLabel
              key={locationType}
              control={
                <Checkbox
                  checked={isLocationTypeChecked(locationType)}
                  onChange={() => handleLocationTypeChange(locationType)}
                />
              }
              label={locationType}
            />
          ))}
        </Collapse>
      </Collapse>
    </>
  );
};

export default LocationFilterComponent;
