import {it, expect, vi, beforeEach} from 'vitest';
import {render, screen, fireEvent} from '@testing-library/react';
import NewPostForm from './NewPostForm.jsx';

beforeEach(() => {
  vi.restoreAllMocks();
});

/**
 * set textarea value via change event
 * @param {string} value - textarea value
 */
function setContent(value) {
  fireEvent.change(screen.getByLabelText('post content'), {
    target: {value},
  });
}

it('renders a post content textarea', () => {
  render(<NewPostForm onSubmit={vi.fn()} />);
  expect(screen.getByLabelText('post content')).toBeInTheDocument();
}, 8000);

it('Post button is disabled when content is empty', () => {
  render(<NewPostForm onSubmit={vi.fn()} />);
  expect(screen.getByText('Post')).toBeDisabled();
});

it('Post button is enabled after typing content', () => {
  render(<NewPostForm onSubmit={vi.fn()} />);
  setContent('Hello');
  expect(screen.getByText('Post')).not.toBeDisabled();
});

it('calls onSubmit with content and default public access', () => {
  const onSubmit = vi.fn();
  render(<NewPostForm onSubmit={onSubmit} />);
  setContent('My new post');
  fireEvent.click(screen.getByText('Post'));
  expect(onSubmit).toHaveBeenCalledWith('My new post', 'public');
});

it('clears the content field after submitting', () => {
  render(<NewPostForm onSubmit={vi.fn()} />);
  setContent('Cleared after submit');
  fireEvent.click(screen.getByText('Post'));
  expect(screen.getByLabelText('post content')).toHaveValue('');
});

it('does not show visibility selector when showAccess is false', () => {
  render(<NewPostForm onSubmit={vi.fn()} showAccess={false} />);
  expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
});

it('calls onSubmit without access when showAccess is false', () => {
  const onSubmit = vi.fn();
  render(<NewPostForm onSubmit={onSubmit} showAccess={false} />);
  setContent('No access');
  fireEvent.click(screen.getByText('Post'));
  expect(onSubmit).toHaveBeenCalledWith('No access', undefined);
});

it('calls onSubmit with private access after changing visibility', () => {
  const onSubmit = vi.fn();
  render(<NewPostForm onSubmit={onSubmit} />);
  setContent('Secret');
  fireEvent.mouseDown(screen.getByRole('combobox'));
  fireEvent.click(screen.getByRole('option', {name: 'Private'}));
  fireEvent.click(screen.getByText('Post'));
  expect(onSubmit).toHaveBeenCalledWith('Secret', 'private');
}, 10000);
