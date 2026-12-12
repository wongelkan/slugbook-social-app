import {vi, expect} from 'vitest';
// for model tests to prevent copy paste code
/**
 * global fetch to return ok response with data for model tests
 * @param {object} data - json body to return
 */
export function stubFetchOk(data) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(data),
  }));
}

/** global fetch to return not ok response */
export function stubFetchNotOk() {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ok: false}));
}

/**
 * toggle drawer test: render, wait for menu, click, assert groups
 * @param {object} deps - screen, userEvent, waitFor
 * @param {() => void} renderFn - call to render the page
 */
export async function runDrawerToggleTest(deps, renderFn) {
  const {screen, userEvent, waitFor} = deps;
  renderFn();
  await waitFor(() => {
    expect(screen.getByLabelText('open navigation')).toBeInTheDocument();
  });
  await userEvent.click(screen.getByLabelText('open navigation'));
  expect(screen.getAllByText('Your Groups').length).toBeGreaterThan(0);
}
