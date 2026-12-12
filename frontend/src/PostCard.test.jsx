import {it, expect, vi} from 'vitest';
import {render, screen, fireEvent} from '@testing-library/react';
import PostCard from './PostCard.jsx';

const post = {
  id: 'p1',
  content: 'Hello World',
  date: new Date().toISOString(),
  authorName: 'Molly Member',
  authorId: 'uid-1',
  likeCount: 0,
  likedByCurrentUser: false,
};

it('renders post content and author name', () => {
  render(<PostCard post={post} />);
  expect(screen.getByText('Hello World')).toBeInTheDocument();
  expect(screen.getByText('Molly Member')).toBeInTheDocument();
});

it('does not show edit button when onEdit is not provided', () => {
  render(<PostCard post={post} />);
  expect(screen.queryByLabelText('edit post')).not.toBeInTheDocument();
});

it('does not show delete button when onDelete is not provided', () => {
  render(<PostCard post={post} />);
  expect(screen.queryByLabelText('delete post')).not.toBeInTheDocument();
});

it('shows edit button when onEdit is provided', () => {
  render(<PostCard post={post} onEdit={vi.fn()} />);
  expect(screen.getByLabelText('edit post')).toBeInTheDocument();
});

it('shows delete button when onDelete is provided', () => {
  render(<PostCard post={post} onDelete={vi.fn()} />);
  expect(screen.getByLabelText('delete post')).toBeInTheDocument();
});

it('shows save button when onSaveToggle is provided and not saved', () => {
  render(<PostCard post={post} onSaveToggle={vi.fn()} isSaved={false} />);
  expect(screen.getByLabelText('save post')).toBeInTheDocument();
});

it('shows unsave button when onSaveToggle is provided and saved', () => {
  render(<PostCard post={post} onSaveToggle={vi.fn()} isSaved />);
  expect(screen.getByLabelText('unsave post')).toBeInTheDocument();
});

it('clicking bookmark calls onSaveToggle with post id', () => {
  const onSaveToggle = vi.fn();
  render(<PostCard post={post} onSaveToggle={onSaveToggle} />);
  fireEvent.click(screen.getByLabelText('save post'));
  expect(onSaveToggle).toHaveBeenCalledWith('p1');
});

it('shows like button with count when onLikeToggle is provided', () => {
  render(<PostCard post={post} onLikeToggle={vi.fn()} likeCount={3} />);
  expect(screen.getByLabelText('like post')).toHaveTextContent('3');
});

it('clicking like calls onLikeToggle with id and liked state', () => {
  const onLikeToggle = vi.fn();
  render(
      <PostCard
        post={post}
        onLikeToggle={onLikeToggle}
        likedByCurrentUser={false}
      />,
  );
  fireEvent.click(screen.getByLabelText('like post'));
  expect(onLikeToggle).toHaveBeenCalledWith('p1', false);
});

it('clicking delete calls onDelete with the post id', () => {
  const onDelete = vi.fn();
  render(<PostCard post={post} onDelete={onDelete} />);
  fireEvent.click(screen.getByLabelText('delete post'));
  expect(onDelete).toHaveBeenCalledWith('p1');
});

it('clicking edit shows textarea with current content', () => {
  render(<PostCard post={post} onEdit={vi.fn()} />);
  fireEvent.click(screen.getByLabelText('edit post'));
  expect(screen.getByLabelText('edit post content')).toBeInTheDocument();
  expect(screen.getByDisplayValue('Hello World')).toBeInTheDocument();
});

it('clicking save calls onEdit with post id and updated content', () => {
  const onEdit = vi.fn();
  render(<PostCard post={post} onEdit={onEdit} />);
  fireEvent.click(screen.getByLabelText('edit post'));
  const field = screen.getByLabelText('edit post content');
  fireEvent.change(field, {target: {value: 'Updated content'}});
  fireEvent.click(screen.getByText('Save'));
  expect(onEdit).toHaveBeenCalledWith('p1', 'Updated content');
});

it('clicking cancel closes edit mode without calling onEdit', () => {
  const onEdit = vi.fn();
  render(<PostCard post={post} onEdit={onEdit} />);
  fireEvent.click(screen.getByLabelText('edit post'));
  fireEvent.change(
      screen.getByLabelText('edit post content'),
      {target: {value: 'Discarded'}},
  );
  fireEvent.click(screen.getByText('Cancel'));
  expect(onEdit).not.toHaveBeenCalled();
  expect(screen.getByText('Hello World')).toBeInTheDocument();
});
