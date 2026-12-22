import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '../../test/test-utils';
import userEvent from '@testing-library/user-event';
import { avalancheFuji } from 'wagmi/chains';
import Header from './Header';

const mockConnect = vi.fn();
const mockDisconnect = vi.fn();
const mockSwitchChain = vi.fn();
let mockIsConnected = false;
let mockAddress: `0x${string}` | undefined = undefined;
let mockChainId: number | undefined = undefined;

vi.mock('wagmi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('wagmi')>();
  return {
    ...actual,
    useConnect: () => ({
      mutate: mockConnect,
    }),
    useConnectors: () => [{ id: 'mock-connector', name: 'Mock Wallet' }],
    useDisconnect: () => ({
      mutate: mockDisconnect,
    }),
    useSwitchChain: () => ({
      mutate: mockSwitchChain,
      isPending: false,
    }),
    useConnection: () => ({
      isConnected: mockIsConnected,
      address: mockAddress,
      chainId: mockChainId,
    }),
    useBalance: () => ({
      data: mockIsConnected && mockChainId === avalancheFuji.id
        ? { value: BigInt(1_500_000_000_000_000_000), symbol: 'AVAX' }
        : undefined,
    }),
  };
});

describe('Header', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsConnected = false;
    mockAddress = undefined;
    mockChainId = undefined;
  });

  it('renders navigation links', () => {
    render(<Header />);
    
    expect(screen.getByRole('link', { name: /home/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /films/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /my tickets/i })).toBeInTheDocument();
  });

  it('renders logo image', () => {
    render(<Header />);
    
    const logo = document.querySelector('.logo');
    expect(logo).toBeInTheDocument();
  });

  it('sets document title on mount', () => {
    render(<Header />);
    
    expect(document.title).toBe('Cinema Ticketing');
  });

  it('renders exactly one Connect button when disconnected', () => {
    render(<Header />);
    
    const connectButtons = screen.getAllByRole('button', { name: /connect/i });
    expect(connectButtons).toHaveLength(1);
  });
});

describe('Header - Disconnected State', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsConnected = false;
    mockAddress = undefined;
    mockChainId = undefined;
  });

  it('shows Connect button when wallet is disconnected', () => {
    render(<Header />);
    
    const connectButton = screen.getByRole('button', { name: /connect/i });
    expect(connectButton).toBeInTheDocument();
  });

  it('does not show Disconnect button when wallet is disconnected', () => {
    render(<Header />);
    
    const disconnectButton = screen.queryByRole('button', { name: /disconnect/i });
    expect(disconnectButton).not.toBeInTheDocument();
  });

  it('does not show account address when wallet is disconnected', () => {
    render(<Header />);
    
    const addressElement = document.querySelector('.account-address');
    expect(addressElement).not.toBeInTheDocument();
  });

  it('calls connect when Connect button is clicked', async () => {
    const user = userEvent.setup();
    render(<Header />);
    
    const connectButton = screen.getByRole('button', { name: /connect/i });
    await user.click(connectButton);
    
    expect(mockConnect).toHaveBeenCalledWith({
      connector: { id: 'mock-connector', name: 'Mock Wallet' },
    });
  });
});

describe('Header - Connected State', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsConnected = true;
    mockAddress = '0x1234567890abcdef1234567890abcdef12345678';
    mockChainId = avalancheFuji.id;
  });

  it('shows Disconnect button when wallet is connected', () => {
    render(<Header />);
    
    const disconnectButton = screen.getByRole('button', { name: /disconnect/i });
    expect(disconnectButton).toBeInTheDocument();
  });

  it('does not show Connect button when wallet is connected', () => {
    render(<Header />);
    
    const connectButton = screen.queryByRole('button', { name: /^connect$/i });
    expect(connectButton).not.toBeInTheDocument();
  });

  it('displays truncated wallet address when connected', () => {
    render(<Header />);
    
    const addressElement = screen.getByText('0x1234...5678');
    expect(addressElement).toBeInTheDocument();
  });

  it('displays native AVAX balance when connected', () => {
    render(<Header />);

    expect(screen.getByText('1.5000 AVAX')).toBeInTheDocument();
  });

  it('displays Avalanche Fuji network when connected on chain 43113', () => {
    render(<Header />);

    expect(screen.getByText('Avalanche Fuji')).toBeInTheDocument();
  });

  it('calls disconnect when Disconnect button is clicked', async () => {
    const user = userEvent.setup();
    render(<Header />);
    
    const disconnectButton = screen.getByRole('button', { name: /disconnect/i });
    await user.click(disconnectButton);
    
    expect(mockDisconnect).toHaveBeenCalled();
  });
});

describe('Header - Wrong Network', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsConnected = true;
    mockAddress = '0x1234567890abcdef1234567890abcdef12345678';
    mockChainId = 1;
  });

  it('shows Wrong network instead of a Fuji balance when connected on another chain', () => {
    render(<Header />);

    expect(screen.getByRole('status')).toHaveTextContent('Wrong network');
    expect(screen.getByRole('button', { name: /switch to avalanche fuji/i })).toBeInTheDocument();
    expect(screen.queryByText('1.5000 AVAX')).not.toBeInTheDocument();
    expect(screen.queryByText('Avalanche Fuji')).not.toBeInTheDocument();
    expect(screen.getByText('0x1234...5678')).toBeInTheDocument();
  });

  it('calls useSwitchChain with Avalanche Fuji when Switch to Avalanche Fuji is clicked', async () => {
    const user = userEvent.setup();
    render(<Header />);

    await user.click(screen.getByRole('button', { name: /switch to avalanche fuji/i }));

    expect(mockSwitchChain).toHaveBeenCalledWith({ chainId: avalancheFuji.id });
  });

  it('treats an unconfigured chain id as Wrong network without using a configured chain object', () => {
    mockChainId = 11155111;
    render(<Header />);

    expect(screen.getByRole('status')).toHaveTextContent('Wrong network');
    expect(screen.getByRole('button', { name: /switch to avalanche fuji/i })).toBeInTheDocument();
    expect(screen.queryByText('1.5000 AVAX')).not.toBeInTheDocument();
  });
});
