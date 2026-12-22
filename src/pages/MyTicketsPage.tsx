import '../pages/MyTicketsPage.css';
import MyTickets from '../components/my-tickets/MyTickets';
import { useConnection, useReadContract } from 'wagmi';
import { avalancheFuji } from 'wagmi/chains';
import CinemaMarketABI from '../abi/CinemaMarket.json';
import { BeatLoader } from 'react-spinners';
import { useEffect, useState } from 'react';
import { loadTickets } from '../load/load';
import { TicketEV } from '../types/types';

const MyTicketsPage = () => {
  const [isInitialised, setInit] = useState(false);
  const [tickets, setTickets] = useState<TicketEV[]>([]);
  const { address } = useConnection();
  
  const { data, isLoading } = useReadContract({
    address: import.meta.env.VITE_CINEMA_MARKET_ADDRESS as `0x${string}`,
    abi: CinemaMarketABI.abi,
    functionName: 'fetchTicketsForOwner',
    args: [address],
    chainId: avalancheFuji.id,
  });

  useEffect(() => {
    async function fetchData() {
      if (data) {
        const ticketsList = await loadTickets(data as Array<unknown>);
        setTickets([...ticketsList]);
        console.log(ticketsList);
      }
      setInit(true);
    }

    if (!isLoading) {
      fetchData();
    }
  }, [data, isLoading, isInitialised]);

  return (
    <div className="my-tickets-page">
      <div className={isLoading ? 'loader' : 'hidden'}>
        <h1>Loading...</h1>
        <BeatLoader color="#6366f1" loading={isLoading} />
      </div>
      <MyTickets loading={isLoading} tickets={tickets}></MyTickets>
    </div>
  );
};

export default MyTicketsPage;
