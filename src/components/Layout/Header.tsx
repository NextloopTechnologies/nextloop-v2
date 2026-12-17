import { useAnimation } from 'framer-motion';
import { MoveRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

import LoaderSvg from '../Loader/loader';
import {
  availableIndustries,
  availableServices,
} from '../../utils/staticTextImgData';
import { NextLoopColoredLogo } from '../../../assets';

interface HeaderProps {
  isSticky: boolean;
  headerColor?: string;
}

const Header: React.FC<HeaderProps> = ({ isSticky, headerColor }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showIndustriesDropdown, setShowIndustriesDropdown] = useState(false);
  const [showServicesDropdown, setShowServicesDropdown] = useState(false);
  const [showProductsDropdown, setShowProductsDropdown] = useState(false);
  const headerAnimation = useAnimation();
  const router = useRouter();
  const { pathname } = router;

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.pageYOffset;

      setIsScrolled(scrollTop > 0);
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    headerAnimation.start({
      color: !isSticky ? 'white' : 'black',
      position: isSticky ? 'sticky' : 'absolute',
      top: isSticky ? 0 : undefined,
      transition: {
        duration: 0.5,
      },
    });
  }, [isScrolled, isSticky, headerAnimation, headerColor]);

  useEffect(() => {
    const handleStart = () => {
      setIsLoading(true);
    };

    const handleComplete = () => {
      setIsLoading(false);
    };

    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleComplete);

    return () => {
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleComplete);
    };
  }, [router]);

  // Portfolio detail pages open on a black hero now, like the index, so only
  // careers detail pages still need the solid header from the top.
  const isLightPage = pathname.startsWith('/careers/');
  return (
    <>
      {isLoading && (
        <div className='fixed top-0 left-0 w-full h-full flex items-center justify-center bg-black bg-opacity-95 z-50'>
          <LoaderSvg />
        </div>
      )}
      <nav
        className={`px-10 fixed transition-all duration-300 ease-in-out top-0 left-0 w-full z-30 ${
          isSticky || isLightPage
            ? 'bg-white text-black shadow-md'
            : headerColor ?? 'text-white'
        }`}
      >
        <div className='flex justify-between'>
          <Image
            src={NextLoopColoredLogo}
            width={80}
            height={60}
            alt='NextLoopLogo'
            onClick={() => router.push('/')}
          />
          <ul className='flex space-x-4 items-center'>
            <li className={`${pathname === '/' && 'text-orange-500'}`}>
              <Link href='/'>Home</Link>
            </li>
            <li className={`${pathname === '/about-us' && 'text-orange-500'}`}>
              <Link href='/about-us'>About us</Link>
            </li>
            <li
              className={`relative ${
                pathname.startsWith('/domain') && 'text-orange-500'
              }`}
              onMouseEnter={() => setShowIndustriesDropdown(true)}
              onMouseLeave={() => setShowIndustriesDropdown(false)}
            >
              <div
                className='cursor-pointer'
                role='button'
                aria-haspopup='true'
              >
                Industries
              </div>
              {showIndustriesDropdown && (
                <ul className='absolute left-0 mt-0 w-48 rounded-2xl rounded-tl-none shadow-lg bg-black ring-1 ring-black ring-opacity-5 py-2 pr-2 border border-orange-500 space-y-3'>
                  {availableIndustries.map((industry) => (
                    <li
                      key={industry.name}
                      className={` hover:bg-orange-500 text-white text-sm rounded-sm ${
                        pathname === industry.href
                          ? 'bg-orange-500 text-white'
                          : ''
                      }`}
                    >
                      <Link href={industry.href} className='block px-3 py-1'>
                        {industry.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
            <li className={`${pathname === '/portfolio' && 'text-orange-500'}`}>
              <Link href='/portfolio'>Portfolio</Link>
            </li>
            <li
              className={`relative ${
                pathname.startsWith('/products') && 'text-orange-500'
              }`}
              onMouseEnter={() => setShowProductsDropdown(true)}
              onMouseLeave={() => setShowProductsDropdown(false)}
            >
              <Link
                href='/products/hospital-management-software'
                className='cursor-pointer'
                aria-haspopup='true'
              >
                Products
              </Link>
              {showProductsDropdown && (
                <ul className='absolute left-0 mt-0 w-64 rounded-2xl rounded-tl-none shadow-lg bg-black ring-1 ring-black ring-opacity-5 py-2 pr-2 border border-orange-500 space-y-3'>
                  <li
                    className={` hover:bg-orange-500 text-white text-sm rounded-sm ${
                      pathname === '/products/hospital-management-software'
                        ? 'bg-orange-500 text-white'
                        : ''
                    }`}
                  >
                    <Link
                      href='/products/hospital-management-software'
                      className='block px-3 py-1'
                    >
                      Hospital Management Software
                    </Link>
                  </li>
                </ul>
              )}
            </li>

            <li
              className={`relative ${
                pathname.startsWith('/services') && 'text-orange-500'
              }`}
              onMouseEnter={() => setShowServicesDropdown(true)}
              onMouseLeave={() => setShowServicesDropdown(false)}
            >
              <Link
                href='/services'
                className='cursor-pointer'
                aria-haspopup='true'
              >
                Services
              </Link>
              {showServicesDropdown && (
                <ul className='absolute left-0 mt-0 w-64 rounded-2xl rounded-tl-none shadow-lg bg-black ring-1 ring-black ring-opacity-5 py-2 pr-2 border border-orange-500 space-y-3'>
                  {availableServices.map((service) => (
                    <li
                      key={service.name}
                      className={` hover:bg-orange-500 text-white text-sm rounded-sm ${
                        pathname === service.href
                          ? 'bg-orange-500 text-white'
                          : ''
                      }`}
                    >
                      <Link href={service.href} className='block px-3 py-1'>
                        {service.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>

            <li className={`${pathname === '/careers' && 'text-orange-500'}`}>
              <Link href='/careers'>Careers</Link>
            </li>
            <li className={`${pathname === '/blog' && 'text-orange-500'}`}>
              <Link href='/blog'>Blogs</Link>
            </li>
            <li className={`${pathname === '/culture' && 'text-orange-500'}`}>
              <Link href='/culture'>Culture</Link>
            </li>
            <li>
              <Link
                className='bg-orange-500 ml-10 text-white px-5 py-3 rounded-full flex items-center justify-center'
                href='/contact-us'
              >
                Contact Us{' '}
                <span className='ml-1'>
                  {' '}
                  <MoveRight size={20} />
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </nav>
    </>
  );
};

export default Header;
