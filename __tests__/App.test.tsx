import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import App from '../App';

describe('App', () => {
  it('renders the auth flow once initial session restore completes', async () => {
    const { getByTestId } = await render(<App />);

    await waitFor(() => {
      expect(getByTestId('login-submit-button')).toBeTruthy();
    });
  });
});
