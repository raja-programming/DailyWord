package dailyword.config;

import javax.sql.DataSource;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.boot.jdbc.DataSourceBuilder;

@Configuration
public class LectionaryDataSourceConfig {

    @Bean(name = "lectionaryDataSource")
    public DataSource lectionaryDataSource(
            @Value("${lectionary.datasource.url}") String url,
            @Value("${lectionary.datasource.username}") String username,
            @Value("${lectionary.datasource.password}") String password) {

        return DataSourceBuilder.create()
                .driverClassName("com.mysql.cj.jdbc.Driver")
                .url(url)
                .username(username)
                .password(password)
                .build();
    }

    @Bean(name = "lectionaryJdbcTemplate")
    public JdbcTemplate lectionaryJdbcTemplate(
            @org.springframework.beans.factory.annotation.Qualifier("lectionaryDataSource")
            DataSource dataSource) {
        return new JdbcTemplate(dataSource);
    }
}