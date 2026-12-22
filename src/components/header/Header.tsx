import './Header.css'
import logo from '../../assets/vue.png'
import { useConnect, useDisconnect, useConnection, useConnectors, useBalance, useSwitchChain } from 'wagmi'
import { avalancheFuji } from 'wagmi/chains'
import { formatEther } from 'viem'
import { useEffect } from 'react'

const Header = () => {
    const { mutate: connect } = useConnect()
    const connectors = useConnectors()
    const { isConnected, address, chainId } = useConnection()
    const { mutate: disconnect } = useDisconnect()
    const { mutate: switchChain, isPending: isSwitching } = useSwitchChain()
    const isOnFuji = chainId === avalancheFuji.id
    const isWrongNetwork = Boolean(isConnected && chainId !== undefined && !isOnFuji)
    const { data: nativeBalance } = useBalance({
        address,
        chainId: avalancheFuji.id,
        query: { enabled: Boolean(address) && isOnFuji },
    })

    useEffect(() => {
        document.title = 'Cinema Ticketing';
    }, []);

    const handleConnect = () => {
        const connector = connectors[0];
        if (connector) {
            connect({ connector });
        }
    };

    const handleSwitchToFuji = () => {
        switchChain({ chainId: avalancheFuji.id });
    };

    const formatAddress = (addr: string) => {
        return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
    };

    const formattedBalance = nativeBalance
        ? `${Number.parseFloat(formatEther(nativeBalance.value)).toFixed(4)} ${nativeBalance.symbol}`
        : null;

    return(
        <div className='navbar'>
            <img src={logo} alt='' className='logo'/>
            <ul>
                <li><a href='/'>Home</a></li>
                <li><a href='/films'>Films</a></li>
                <li><a href='/mytickets'>My Tickets</a></li>
            </ul>
            {!isConnected ? (
                <button className='connect-button' onClick={handleConnect}>
                    Connect
                </button>
            ) : (
                <div className='account-controls'>
                    <span className='account-address'>{address && formatAddress(address)}</span>
                    {isWrongNetwork ? (
                        <>
                            <span className='account-network account-network-error' role='status'>
                                Wrong network
                            </span>
                            <button
                                className='switch-network-button'
                                onClick={handleSwitchToFuji}
                                disabled={isSwitching}
                            >
                                Switch to Avalanche Fuji
                            </button>
                        </>
                    ) : (
                        <>
                            {isOnFuji && (
                                <span className='account-network'>Avalanche Fuji</span>
                            )}
                            {formattedBalance && (
                                <span className='account-balance'>{formattedBalance}</span>
                            )}
                        </>
                    )}
                    <button className='disconnect-button' onClick={() => disconnect()}>
                        Disconnect
                    </button>
                </div>
            )}
        </div>
    )
}

export default Header;
