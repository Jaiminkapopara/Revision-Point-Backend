export const convertPriceToCoins = (price, ratePerUnit = 10) => {

    if (price <= 0) {
        return
        // throw new Error('Invalid price value');
    }

    const coins = Math.ceil(Number(price) * ratePerUnit);
    return coins;
}
