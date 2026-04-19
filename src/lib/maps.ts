export const loadGoogleMaps = (apiKey: string): Promise<any> => {
  return new Promise((resolve, reject) => {
    if ((window as any).google) {
      resolve((window as any).google);
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve((window as any).google);
    script.onerror = (err) => reject(err);
    document.head.appendChild(script);
  });
};

export const calculateFare = (distanceInKm: number) => {
  const baseFare = 20;
  const perKm = 5;
  return baseFare + (distanceInKm * perKm);
};
