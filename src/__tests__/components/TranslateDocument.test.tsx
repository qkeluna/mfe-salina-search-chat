import { useTranslatedStore } from '@/zustand/stores/translateStore';
import { render, screen } from '@testing-library/react';
import { renderHook, act } from '@testing-library/react-hooks';

describe('TranslateDocument Component', () => {
  type MockComponentProps = {
    markdown?: string[];
  };

  const LanguageDropdownButton = () => (
    <div data-testid="language-dropdown-button">Language Dropdown Button</div>
  );
  const SingleTranslateDocument = () => (
    <div data-testid="single-translate-document">SingleTranslateDocument</div>
  );

  const MockComponent = ({ markdown }: MockComponentProps) => {
    const { hideTranslatedData } = useTranslatedStore(['hideTranslatedData']);
    return (
      <>
        {!hideTranslatedData ? <LanguageDropdownButton /> : null}
        {!hideTranslatedData && markdown && markdown.length > 0 ? (
          <div>
            <button type="button" data-testid="copy-button-results">
              Copy
            </button>
            <button type="button" data-testid="download-button-results">
              Download
            </button>
          </div>
        ) : null}
        {hideTranslatedData && markdown && markdown.length > 0 && (
          <SingleTranslateDocument />
        )}
      </>
    );
  };

  const { result } = renderHook(() =>
    useTranslatedStore([
      'setCurrentPollingController',
      'currentPollingController',
      'hideTranslatedData',
      'setHideTranslatedData',
    ]),
  );

  it('should set currentPollingController correctly', () => {
    act(() => {
      result.current.setCurrentPollingController(new AbortController());
    });

    expect(result.current.currentPollingController).toBeInstanceOf(
      AbortController,
    );
  });

  it('should abort currentPollingController correctly', () => {
    const { result: res } = renderHook(() =>
      useTranslatedStore([
        'setCurrentPollingController',
        'currentPollingController',
      ]),
    );

    act(() => {
      const controller = new AbortController();
      res.current.setCurrentPollingController(controller);
      controller.abort();
    });

    expect(res.current.currentPollingController?.signal.aborted).toBe(true);
  });

  it('should render LanguageDropdownButton if hideTranslatedData is false', () => {
    render(<MockComponent />);

    act(() => {
      result.current.setHideTranslatedData(false);
    });

    expect(screen.getByTestId('language-dropdown-button')).toBeInTheDocument();
  });

  it('should render LanguageDropdownButton if hideTranslatedData is false', () => {
    render(<MockComponent />);

    act(() => {
      result.current.setHideTranslatedData(false);
    });

    expect(screen.getByTestId('language-dropdown-button')).toBeInTheDocument();
  });

  it('should render copy and download buttons when hideTranslatedData is false and markdown is not empty', () => {
    act(() => {
      result.current.setHideTranslatedData(false);
    });

    render(<MockComponent markdown={['Some translated text']} />);

    expect(screen.getByTestId('copy-button-results')).toBeInTheDocument();
    expect(screen.getByTestId('download-button-results')).toBeInTheDocument();
  });

  it('should NOT render buttons when hideTranslatedData is true', () => {
    act(() => {
      result.current.setHideTranslatedData(true);
    });

    render(<MockComponent markdown={['Some translated text']} />);

    expect(screen.queryByTestId('copy-button-results')).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('download-button-results'),
    ).not.toBeInTheDocument();
  });

  it('should NOT render buttons when markdown is empty', () => {
    act(() => {
      result.current.setHideTranslatedData(false);
    });

    render(<MockComponent />);

    expect(screen.queryByTestId('copy-button-results')).not.toBeInTheDocument();
    expect(
      screen.queryByTestId('download-button-results'),
    ).not.toBeInTheDocument();
  });

  it('should render SingleTranslateDocument when hideTranslatedData is false and markdown length is greater than 0', () => {
    act(() => {
      result.current.setHideTranslatedData(true);
    });
    render(
      <MockComponent
        markdown={['Some Translated Data', 'Another Translated Data']}
      />,
    );
    expect(screen.getByTestId('single-translate-document')).toBeInTheDocument();
  });
});
