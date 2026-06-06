const PagoPendiente = () => (
    <div style={styles.container}>
        <div style={styles.card}>
            <h1 style={{ color: '#ffc107' }}>Pago en proceso... ⏳</h1>
            <p>Tu pago está siendo procesado por Mercado Pago.</p>
            <p>Una vez acreditado, te confirmaremos la reserva por email.</p>
            <Link title="Ir a mis reservas" to="/mis-reservas" style={styles.button}>
                Ver mis reservas
            </Link>
        </div>
    </div>
);
export default PagoPendiente;