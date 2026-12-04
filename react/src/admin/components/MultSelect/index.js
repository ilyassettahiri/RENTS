import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { Checkbox, FormControlLabel, Box } from '@mui/material';
import SoftTypography from "components/SoftTypography";
import { useTranslation } from "react-i18next";

const MultSelect = ({ name, options, value, onChange }) => {
  const { t } = useTranslation();
  const [selectedOptions, setSelectedOptions] = useState([]);
  const isMounted = useRef(false);


  

  // Sync incoming value → local state
  useEffect(() => {
    if (Array.isArray(value)) {
      setSelectedOptions(value);
    } else if (typeof value === 'string' && value !== '') {
      setSelectedOptions(value.split(',').map((item) => item.trim()));
    } else {
      setSelectedOptions([]);
    }
  }, [value]);

  
  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true;
      return;
    }
    onChange(selectedOptions.join(', ')); // 👈 changed from selectedOptions to selectedOptions.join(', ')
  }, [selectedOptions]);
  

  const updateSelectedOptions = (optionValue) => {
    setSelectedOptions((prev) =>
      prev.includes(optionValue)
        ? prev.filter((v) => v !== optionValue)
        : [...prev, optionValue]
    );
  };

  const isChecked = (optionValue) => selectedOptions.includes(optionValue);

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', py: 5, px: 2 }}>
      {options.map((option) => (
        <Box
          key={option.value}
          sx={{ maxWidth: '100%' }}
          onClick={() => updateSelectedOptions(option.value)}
        >
          <FormControlLabel
            control={
              <Checkbox
                checked={isChecked(option.value)}
                onChange={() => updateSelectedOptions(option.value)}
                sx={{ display: 'none' }}
              />
            }
            label={
              <Box
                sx={{
                  border: 1,
                  borderColor: isChecked(option.value) ? '#1e90ff' : 'gray',
                  bgcolor: isChecked(option.value) ? '#1e90ff' : 'transparent',
                  px: 2,
                  py: 1.5,
                  m: 0.5,
                  borderRadius: 2,
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontSize: 'small',
                  textAlign: 'center',
                }}
              >
                <SoftTypography
                  component="label"
                  variant="caption"
                  color={isChecked(option.value) ? 'white' : 'inherit'}
                >
                  {/* In the portal language (the options were always English); the saved value stays
                      the English one. No forced Title Case: it gave "Sac À Dos" in French. */}
                  {t(option.label)}
                </SoftTypography>
              </Box>
            }
          />
        </Box>
      ))}
    </Box>
  );
};

MultSelect.propTypes = {
  name: PropTypes.string.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
  onChange: PropTypes.func.isRequired,
};

export default MultSelect;