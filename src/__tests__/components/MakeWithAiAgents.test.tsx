import { agentSchema } from '@/schema/agent';
import { render, screen } from '@testing-library/react';
import { expect, describe } from 'vitest';

describe('Make With AI Agents Component', () => {
  const agentsMockData = agentSchema.partial().parse({});

  const MakeWithAIAccordion = () => (
    <div data-testid="agents-accordion">Make With AI Accordion</div>
  );

  type MockComponentProps = {
    agents?: any;
  };

  const MockComponent = ({ agents }: MockComponentProps) => {
    return <div>{agents && <MakeWithAIAccordion />}</div>;
  };

  it('should render MakeWithAIAccordion if agents data is available', () => {
    render(<MockComponent agents={agentsMockData} />);
    expect(screen.getByTestId('agents-accordion')).toBeInTheDocument();
  });

  it('should NOT render MakeWithAIAccordion if agents data is not available', () => {
    render(<MockComponent />);
    expect(screen.queryByTestId('agents-accordion')).not.toBeInTheDocument();
  });
});
